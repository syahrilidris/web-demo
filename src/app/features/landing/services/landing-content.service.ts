import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import {
  LandingContent,
  LandingContentState,
} from '../models/landing-content.model';

/** Swap this path for the content API. The response must match LandingContent. */
const LANDING_CONTENT_URL = 'content/landing.json';

@Injectable({ providedIn: 'root' })
export class LandingContentService {
  private readonly http = inject(HttpClient);

  private readonly state$ = this.http.get<LandingContent>(LANDING_CONTENT_URL).pipe(
    map((content): LandingContentState => ({ content, error: false, loading: false })),
    catchError(() => of<LandingContentState>({ content: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<LandingContentState> {
    return this.state$;
  }
}
