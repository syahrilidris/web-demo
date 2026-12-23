import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../ui/button/button.component';
import { OpenMageService } from '../../../services/openmage.service';

@Component({
  selector: 'app-signin-form',
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ButtonComponent,
  ],
  templateUrl: './signin-form.component.html',
  styles: ``
})
export class SigninFormComponent {

  showPassword = false;
  isChecked = false;

  email = '';
  password = '';
  isLoading = false;
  errorMessage = '';

  readonly arrowIcon =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h12.5M13 6.5 18.5 12 13 17.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  readonly createAccountIcon =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="9" cy="7" r="3.5" stroke="currentColor" stroke-width="1.7"/><path d="M19 8v6M22 11h-6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  readonly journeySteps = [
    { n: 1, label: 'Verify your identity (KYC)' },
    { n: 2, label: 'Discover university programmes' },
    { n: 3, label: 'Submit applications online' },
    { n: 4, label: 'Upload supporting documents' },
    { n: 5, label: 'Track application progress' },
    { n: 6, label: 'Receive admission offers and updates' },
  ] as const;

  constructor(private openMageService: OpenMageService, private router: Router) {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSignIn() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter both username and password';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Call the new OAuth login API
    this.openMageService.loginWithOAuth(this.email, this.password).subscribe({
      next: (response) => {
        
        // Response is wrapped in data object
        const data = response.data || response;
        
        // Check if we got oauth_token and oauth_verifier
        if (data.oauth_token && data.oauth_verifier) {
          // Store tokens using the service (which updates both localStorage and internal state)
          this.openMageService.storeAuthTokens({
            oauth_token: data.oauth_token,
            oauth_verifier: data.oauth_verifier,
            oauth_token_secret: data.oauth_token_secret || '',
            user_type: data.user_type,
            user_id: data.user_id,
            admin_id: data.admin_id
          });

          this.isLoading = false;

          const home = String(data.user_type ?? '').toLowerCase() === 'customer' ? '/customer' : '/dashboard';
          this.router.navigate([home]);
        } else {
          this.errorMessage = 'Login failed: Missing OAuth tokens in response';
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || error?.error?.error || 'Login failed. Please check your credentials.';
        this.isLoading = false;
      }
    });
  }

}
