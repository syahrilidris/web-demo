import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services';

/**
 * Loading Interceptor
 * 
 * Responsibilities:
 * - Track HTTP request progress
 * - Show loading indicators during requests
 * - Hide loading indicators when requests complete
 * - Handle request counting (multiple concurrent requests)
 */
@Injectable()
export class LoadingInterceptor implements HttpInterceptor {

  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip loading tracking for certain requests
    if (this.shouldSkipLoading(req)) {
      return next.handle(req);
    }

    // Increment request count
    this.loadingService.show();

    return next.handle(req).pipe(
      finalize(() => {
        // Decrement request count and hide if no more requests
        this.loadingService.hide();
      })
    );
  }

  /**
   * Check if request should skip loading tracking
   * Typically: polling requests, non-critical requests
   */
  private shouldSkipLoading(req: HttpRequest<any>): boolean {
    // Could skip certain endpoints if needed
    // For now, track all requests
    return false;
  }
}
