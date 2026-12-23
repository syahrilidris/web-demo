import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { AboutContent, AboutContentState } from '../models/about-content.model';

const ABOUT_CONTENT_URL = 'content/about.json';

@Injectable({ providedIn: 'root' })
export class AboutContentService {
  private readonly http = inject(HttpClient);

  private readonly state$ = this.http.get<AboutContent>(ABOUT_CONTENT_URL).pipe(
    map((content): AboutContentState => ({ content, error: false, loading: false })),
    catchError(() => of<AboutContentState>({ content: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<AboutContentState> {
    return this.state$;
  }
}
