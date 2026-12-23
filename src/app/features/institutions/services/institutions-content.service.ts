import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import {
  InstitutionsContent,
  InstitutionsContentState,
} from '../models/institutions-content.model';

const INSTITUTIONS_CONTENT_URL = 'content/institutions.json';

@Injectable({ providedIn: 'root' })
export class InstitutionsContentService {
  private readonly http = inject(HttpClient);

  private readonly state$ = this.http.get<InstitutionsContent>(INSTITUTIONS_CONTENT_URL).pipe(
    map((content): InstitutionsContentState => ({ content, error: false, loading: false })),
    catchError(() => of<InstitutionsContentState>({ content: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<InstitutionsContentState> {
    return this.state$;
  }
}
