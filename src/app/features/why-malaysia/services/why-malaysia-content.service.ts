import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { ContentState, StudentStoriesContent, WhyMalaysiaContent } from '../models/why-malaysia.model';

@Injectable({ providedIn: 'root' })
export class WhyMalaysiaContentService {
  private readonly http = inject(HttpClient);

  private readonly reasons$ = this.load<WhyMalaysiaContent>('content/why-malaysia.json');
  private readonly stories$ = this.load<StudentStoriesContent>('content/student-stories.json');

  reasons(): Observable<ContentState<WhyMalaysiaContent>> {
    return this.reasons$;
  }

  stories(): Observable<ContentState<StudentStoriesContent>> {
    return this.stories$;
  }

  private load<T>(url: string): Observable<ContentState<T>> {
    return this.http.get<T>(url).pipe(
      map((content): ContentState<T> => ({ content, error: false, loading: false })),
      catchError(() => of<ContentState<T>>({ content: null, error: true, loading: false })),
      shareReplay(1),
    );
  }
}
