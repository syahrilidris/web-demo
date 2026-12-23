import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services';

/**
 * Error Interceptor
 * 
 * Responsibilities:
 * - Handle HTTP errors globally
 * - Log errors for debugging
 * - Handle 401 Unauthorized (logout user)
 * - Provide user-friendly error messages
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        this.handleError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): void {
    let errorMessage = this.getErrorMessage(error);

    console.error('HTTP Error:', {
      status: error.status,
      statusText: error.statusText,
      message: errorMessage,
      url: error.url
    });

    // Handle 401 Unauthorized
    if (error.status === 401) {
      this.handleUnauthorized();
      return;
    }

    // Handle 403 Forbidden
    if (error.status === 403) {
      this.handleForbidden();
      return;
    }

    // Handle 404 Not Found
    if (error.status === 404) {
      this.handleNotFound();
      return;
    }

    // Handle 500 Server Error
    if (error.status >= 500) {
      this.handleServerError(error);
      return;
    }

    // Log other errors
    console.warn('HTTP Error:', errorMessage);
  }

  /**
   * Get user-friendly error message
   */
  private getErrorMessage(error: HttpErrorResponse): string {
    // Try to get error from response body
    if (error.error?.message) {
      return error.error.message;
    }
    if (error.error?.error) {
      return error.error.error;
    }

    // Fallback to status text
    if (error.statusText && error.statusText !== 'Unknown Error') {
      return error.statusText;
    }

    // Default message
    return `HTTP Error ${error.status}`;
  }

  /**
   * Handle 401 Unauthorized
   */
  private handleUnauthorized(): void {
    console.error('Session expired. Logging out...');
    this.authService.logout();
    this.router.navigate(['/signin']);
  }

  /**
   * Handle 403 Forbidden
   */
  private handleForbidden(): void {
    console.error('Access denied');
    this.router.navigate([this.authService.homePath()]);
  }

  /**
   * Handle 404 Not Found
   */
  private handleNotFound(): void {
    console.warn('Resource not found');
    // Could navigate to 404 page if desired
  }

  /**
   * Handle 5xx Server Errors
   */
  private handleServerError(error: HttpErrorResponse): void {
    console.error('Server error', error.status);
    // Could show a generic error message to user
  }
}
