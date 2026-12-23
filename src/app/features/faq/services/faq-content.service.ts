import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { FaqContent, FaqContentState } from '../models/faq-content.model';

@Injectable({ providedIn: 'root' })
export class FaqContentService {
  private readonly http = inject(HttpClient);

  private readonly state$ = this.http.get<FaqContent>('content/faq.json').pipe(
    map((content): FaqContentState => ({ content, error: false, loading: false })),
    catchError(() => of<FaqContentState>({ content: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<FaqContentState> {
    return this.state$;
  }
}
