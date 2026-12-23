import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services';

/**
 * OAuth Interceptor
 * 
 * Responsibilities:
 * - Automatically inject OAuth Authorization header into HTTP requests
 * - Handle OAuth token management and refresh
 * - Exclude certain requests (like auth requests) from OAuth injection
 */
@Injectable()
export class OAuthInterceptor implements HttpInterceptor {

  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip OAuth injection for certain URLs
    if (this.shouldSkipOAuth(req)) {
      return next.handle(req);
    }

    // Only add OAuth header for API requests
    if (this.isApiRequest(req)) {
      const oauthToken = this.authService.getOAuthToken();
      const oauthTokenSecret = this.authService.getOAuthTokenSecret();

      // Only add header if we have OAuth tokens
      if (oauthToken && oauthTokenSecret) {
        // Build OAuth header
        const authHeader = this.buildSimpleOAuthHeader(oauthToken);
        req = req.clone({
          setHeaders: {
            'Authorization': authHeader
          }
        });
      }
    }

    return next.handle(req);
  }

  /**
   * Check if request should skip OAuth injection
   * Typically: login, signup, public endpoints
   */
  private shouldSkipOAuth(req: HttpRequest<any>): boolean {
    const url = req.url.toLowerCase();
    
    // Skip OAuth for authentication endpoints
    if (url.includes('/oauth/login') || 
        url.includes('/auth') || 
        url.includes('/signin') || 
        url.includes('/signup')) {
      return true;
    }

    return false;
  }

  /**
   * Check if request is an API request
   */
  private isApiRequest(req: HttpRequest<any>): boolean {
    const url = req.url.toLowerCase();
    return url.includes('/api/') || 
           url.includes('/oauth/') ||
           url.includes('/rest/');
  }

  /**
   * Build simple OAuth Authorization header
   * Note: Full OAuth 1.0a signature should be handled by the services
   * This is a fallback for basic token injection
   */
  private buildSimpleOAuthHeader(token: string): string {
    return `Bearer ${token}`;
  }
}
