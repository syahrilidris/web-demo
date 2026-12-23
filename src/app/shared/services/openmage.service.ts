import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type { AuthToken, LoginResponse } from './auth.service';

import { AuthService, AuthToken, LoginResponse } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class OpenMageService {

  constructor(private authService: AuthService) {}

  loginWithOAuth(username: string, password: string): Observable<LoginResponse> {
    return this.authService.login(username, password);
  }

  storeAuthTokens(authToken: AuthToken): void {
    this.authService.storeAuthTokens(authToken);
  }

  getIsAuthenticated(): Observable<boolean> {
    return this.authService.getIsAuthenticated();
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  logout(): void {
    this.authService.logout();
  }

  setAuthenticationState(isAuthenticated: boolean): void {
    if (!isAuthenticated) this.logout();
  }

  /** @deprecated Use AuthService.login() instead */
  initiateOAuth(): void {
    console.warn('initiateOAuth is deprecated. Use AuthService.login() instead.');
  }

  /** @deprecated Use AuthService.storeAuthTokens() after OAuth callback */
  handleOAuthCallback(_callbackParams: URLSearchParams): void {
    console.warn('handleOAuthCallback is deprecated. Use AuthService.storeAuthTokens() instead.');
  }
}
