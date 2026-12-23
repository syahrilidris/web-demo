import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { OPENMAGE_CONFIG } from '../../../environments/openmage.config';

export interface AuthToken {
  oauth_token: string;
  oauth_verifier: string;
  oauth_token_secret: string;
  user_type?: string;
  user_id?: string;
  admin_id?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: AuthToken;
}

/**
 * Authentication Service
 * 
 * Responsibilities:
 * - Handle user login/logout
 * - Manage OAuth tokens
 * - Persist authentication state
 * - Provide authentication observables
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = OPENMAGE_CONFIG.baseUrl;

  // OAuth State
  private oauthToken: string | null = null;
  private oauthTokenSecret: string | null = null;

  // State management
  private isAuthenticated$ = new BehaviorSubject<boolean>(false);
  private currentUser$ = new BehaviorSubject<Partial<AuthToken> | null>(null);
  private error$ = new BehaviorSubject<string | null>(null);

  constructor(private http: HttpClient) {
    this.loadAuthStateFromStorage();
  }

  /**
   * Load authentication state from localStorage
   */
  private loadAuthStateFromStorage(): void {
    const token = localStorage.getItem('oauth_token');
    const tokenSecret = localStorage.getItem('oauth_token_secret');
    const userType = localStorage.getItem('user_type');
    const userId = localStorage.getItem('user_id');

    if (token && tokenSecret) {
      this.oauthToken = token;
      this.oauthTokenSecret = tokenSecret;
      this.currentUser$.next({
        oauth_token: token,
        oauth_token_secret: tokenSecret,
        user_type: userType || undefined,
        user_id: userId || undefined
      });
      this.isAuthenticated$.next(true);
    }
  }

  /**
   * Login with username and password using OAuth
   * The proxy in front of this endpoint adds the consumer Basic Auth header,
   * so the consumer secret never reaches the browser.
   */
  login(username: string, password: string): Observable<LoginResponse> {
    const headers = { 'Content-Type': 'application/json' };

    const body: LoginRequest = { username, password };

    return this.http.post<LoginResponse>(
      `${this.baseUrl}/oauth/login`,
      body,
      { headers }
    );
  }

  /**
   * Store authentication tokens
   */
  storeAuthTokens(authToken: AuthToken): void {
    localStorage.setItem('oauth_token', authToken.oauth_token);
    localStorage.setItem('oauth_token_secret', authToken.oauth_token_secret);
    localStorage.setItem('oauth_verifier', authToken.oauth_verifier);
    localStorage.setItem('isAuthenticated', 'true');

    if (authToken.user_type) {
      localStorage.setItem('user_type', authToken.user_type);
    }
    if (authToken.user_id) {
      localStorage.setItem('user_id', authToken.user_id);
    }
    if (authToken.admin_id) {
      localStorage.setItem('admin_id', authToken.admin_id);
    }

    // Update internal state
    this.oauthToken = authToken.oauth_token;
    this.oauthTokenSecret = authToken.oauth_token_secret;
    this.currentUser$.next(authToken);
    this.isAuthenticated$.next(true);
  }

  /**
   * Get the current OAuth token
   */
  getOAuthToken(): string | null {
    return this.oauthToken;
  }

  /**
   * Get the current OAuth token secret
   */
  getOAuthTokenSecret(): string | null {
    return this.oauthTokenSecret;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.isAuthenticated$.value;
  }

  /** Customer accounts use the student panel. Everyone else stays on Admission Office. */
  homePath(): string {
    const type = this.currentUser$.value?.user_type ?? localStorage.getItem('user_type') ?? '';
    return type.toLowerCase() === 'customer' ? '/customer' : '/dashboard';
  }

  /**
   * Get authentication state observable
   */
  getIsAuthenticated(): Observable<boolean> {
    return this.isAuthenticated$.asObservable();
  }

  /**
   * Get current user observable
   */
  getCurrentUser(): Observable<Partial<AuthToken> | null> {
    return this.currentUser$.asObservable();
  }

  /**
   * Get error observable
   */
  getError(): Observable<string | null> {
    return this.error$.asObservable();
  }

  /**
   * Set error message
   */
  setError(error: string | null): void {
    this.error$.next(error);
  }

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem('oauth_token');
    localStorage.removeItem('oauth_verifier');
    localStorage.removeItem('oauth_token_secret');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user_type');
    localStorage.removeItem('user_id');
    localStorage.removeItem('admin_id');

    this.oauthToken = null;
    this.oauthTokenSecret = null;

    this.isAuthenticated$.next(false);
    this.currentUser$.next(null);
    this.error$.next(null);
  }
}
