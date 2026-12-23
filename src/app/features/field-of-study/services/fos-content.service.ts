import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { FosContent, FosContentState } from '../models/fos-content.model';

const FOS_CONTENT_URL = 'content/fos-tiles.json';

@Injectable({ providedIn: 'root' })
export class FosContentService {
  private readonly http = inject(HttpClient);

  private readonly state$ = this.http.get<FosContent>(FOS_CONTENT_URL).pipe(
    map((content): FosContentState => ({ content, error: false, loading: false })),
    catchError(() => of<FosContentState>({ content: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<FosContentState> {
    return this.state$;
  }
}
