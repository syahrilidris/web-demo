import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, shareReplay, take } from 'rxjs/operators';
import { FosTile } from '@features/field-of-study/models/fos-content.model';
import { FosContentService } from '@features/field-of-study/services/fos-content.service';
import { CourseCatalog } from '../models/course.model';

export interface CourseCatalogState {
  catalog: (CourseCatalog & { fields: FosTile[] }) | null;
  error: boolean;
  loading: boolean;
}

@Injectable({ providedIn: 'root' })
export class CourseCatalogService {
  private readonly http = inject(HttpClient);
  private readonly fos = inject(FosContentService);

  private readonly state$ = forkJoin({
    catalog: this.http.get<CourseCatalog>('content/courses.json'),
    fos: this.fos.state().pipe(take(1)),
  }).pipe(
    map(({ catalog, fos }): CourseCatalogState => {
      if (!fos.content) {
        return { catalog: null, error: true, loading: false };
      }
      return { catalog: { ...catalog, fields: fos.content.fields }, error: false, loading: false };
    }),
    catchError(() => of<CourseCatalogState>({ catalog: null, error: true, loading: false })),
    shareReplay(1),
  );

  state(): Observable<CourseCatalogState> {
    return this.state$;
  }
}
