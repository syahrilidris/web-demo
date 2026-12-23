import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { OpenMageService } from '@shared/services/openmage.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div class="text-center">
        <h1 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">
          Completing Authorization...
        </h1>
        <p class="text-gray-600 dark:text-gray-400">
          Please wait while we complete your OpenMage authorization.
        </p>
        <div class="mt-8">
          <div class="inline-flex">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class OAuthCallbackComponent implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private openMageService: OpenMageService
  ) {}

  ngOnInit(): void {
    // Get OAuth params from URL
    this.route.queryParams.subscribe(params => {
      
      const oauthToken = params['oauth_token'];
      const oauthVerifier = params['oauth_verifier'];

      if (oauthToken && oauthVerifier) {
        // Get the temporary token secret from session
        const tempSecret = sessionStorage.getItem('oauth_token_secret_temp');

        if (tempSecret) {
          
          // Create callback params
          const callbackParams = new URLSearchParams({
            oauth_token: oauthToken,
            oauth_verifier: oauthVerifier
          });

          // Handle the callback - this will exchange the token and redirect
          this.openMageService.handleOAuthCallback(callbackParams);
        } else {
          console.error('OAuth Callback - Token secret not found in session');
        }
      } else {
        console.error('OAuth Callback - Missing oauth_token or oauth_verifier');
      }
    });
  }
}

