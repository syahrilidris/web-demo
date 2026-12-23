import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Loading Service
 * 
 * Responsibilities:
 * - Track global loading state
 * - Manage loading indicators across the application
 * - Handle multiple concurrent requests
 */
@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private requestCount = 0;
  private isLoading$ = new BehaviorSubject<boolean>(false);

  /**
   * Show loading indicator
   */
  show(): void {
    this.requestCount++;
    if (this.requestCount > 0) {
      this.isLoading$.next(true);
    }
  }

  /**
   * Hide loading indicator
   */
  hide(): void {
    this.requestCount--;
    if (this.requestCount <= 0) {
      this.requestCount = 0;
      this.isLoading$.next(false);
    }
  }

  /**
   * Get loading state observable
   */
  getLoading(): Observable<boolean> {
    return this.isLoading$.asObservable();
  }

  /**
   * Check if currently loading
   */
  isLoading(): boolean {
    return this.isLoading$.value;
  }

  /**
   * Reset loading state
   */
  reset(): void {
    this.requestCount = 0;
    this.isLoading$.next(false);
  }
}
