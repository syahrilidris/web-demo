import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { HowToApplyContent, HowToApplyState } from '../models/how-to-apply.model';

@Injectable({ providedIn: 'root' })
export class HowToApplyContentService {
  private readonly http = inject(HttpClient);

  private readonly state$ = this.http.get<HowToApplyContent>('content/how-to-apply.json').pipe(
    map((content): HowToApplyState => ({ content, error: false, loading: false })),
    catchError(() => of<HowToApplyState>({ content: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<HowToApplyState> {
    return this.state$;
  }
}
