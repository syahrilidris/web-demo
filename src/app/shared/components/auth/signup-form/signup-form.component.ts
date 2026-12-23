import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../ui/button/button.component';

export type SignupStep = 1 | 2 | 3;

@Component({
  selector: 'app-signup-form',
  imports: [CommonModule, RouterModule, FormsModule, ButtonComponent],
  templateUrl: './signup-form.component.html',
  styles: ``,
})
export class SignupFormComponent {
  readonly steps = [
    { id: 1 as const, label: 'Personal' },
    { id: 2 as const, label: 'Login details' },
    { id: 3 as const, label: 'Verify' },
  ];

  readonly journeySteps = [
    { n: 1, label: 'Verify your identity (KYC)' },
    { n: 2, label: 'Discover university programmes' },
    { n: 3, label: 'Submit applications online' },
    { n: 4, label: 'Upload supporting documents' },
    { n: 5, label: 'Track application progress' },
    { n: 6, label: 'Receive admission offers and updates' },
  ] as const;

  readonly genderOptions = [
    { value: 'female', label: 'Female' },
    { value: 'male', label: 'Male' },
    { value: 'other', label: 'Other' },
    { value: 'prefer_not', label: 'Prefer not to say' },
  ];

  readonly nationalityOptions = [
    { value: 'MY', label: 'Malaysia' },
    { value: 'CN', label: 'China' },
    { value: 'IN', label: 'India' },
    { value: 'ID', label: 'Indonesia' },
    { value: 'BD', label: 'Bangladesh' },
    { value: 'PK', label: 'Pakistan' },
    { value: 'NG', label: 'Nigeria' },
    { value: 'SG', label: 'Singapore' },
    { value: 'TH', label: 'Thailand' },
    { value: 'VN', label: 'Vietnam' },
    { value: 'OTHER', label: 'Other' },
  ];

  currentStep = signal<SignupStep>(1);
  errorMessage = '';

  firstName = '';
  lastName = '';
  email = '';
  dateOfBirth = '';
  gender = '';
  nationality = '';

  password = '';
  confirmPassword = '';
  showPassword = false;
  showConfirmPassword = false;

  privacyAccepted = false;
  marketingOptIn = false;
  captchaInput = '';
  captchaCode = '';

  readonly arrowRightIcon =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h12.5M13 6.5 18.5 12 13 17.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  readonly arrowLeftIcon =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H6.5M11 6.5 5.5 12 11 17.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  readonly loginIcon =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 17 15 12 10 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 12H3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M21 4v16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  constructor() {
    this.refreshCaptcha();
  }

  get passwordStrength(): 0 | 1 | 2 | 3 {
    return this.scorePassword(this.password);
  }

  stepState(id: SignupStep): 'done' | 'active' | 'todo' {
    const current = this.currentStep();
    if (id < current) return 'done';
    if (id === current) return 'active';
    return 'todo';
  }

  togglePasswordVisibility(field: 'password' | 'confirm') {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  refreshCaptcha() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    this.captchaCode = code;
    this.captchaInput = '';
  }

  scorePassword(value: string): 0 | 1 | 2 | 3 {
    if (!value) return 0;
    let score = 0;
    if (value.length >= 8) score += 1;
    if (value.length >= 12) score += 1;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)) score += 1;
    return Math.min(score, 3) as 0 | 1 | 2 | 3;
  }

  goBack() {
    this.errorMessage = '';
    const step = this.currentStep();
    if (step > 1) {
      this.currentStep.set((step - 1) as SignupStep);
    }
  }

  goNext() {
    this.errorMessage = '';
    const step = this.currentStep();
    if (step === 1 && !this.validateStep1()) return;
    if (step === 2 && !this.validateStep2()) return;
    if (step < 3) {
      this.currentStep.set((step + 1) as SignupStep);
    }
  }

  onSubmit() {
    this.errorMessage = '';
    if (!this.validateStep3()) return;
    // UI-only for now — wire API later
  }

  private validateStep1(): boolean {
    if (!this.firstName.trim() || !this.lastName.trim()) {
      this.errorMessage = 'Enter your first and last name as shown on your passport.';
      return false;
    }
    if (!/^[A-Za-z0-9 ]+$/.test(this.firstName.trim()) || !/^[A-Za-z0-9 ]+$/.test(this.lastName.trim())) {
      this.errorMessage = 'Names may only use letters A-Z and numbers 0-9.';
      return false;
    }
    if (!this.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.errorMessage = 'Enter a valid email address.';
      return false;
    }
    if (!this.dateOfBirth || !this.gender || !this.nationality) {
      this.errorMessage = 'Complete date of birth, gender and nationality.';
      return false;
    }
    return true;
  }

  private validateStep2(): boolean {
    if (this.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters.';
      return false;
    }
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Password and confirm password do not match.';
      return false;
    }
    return true;
  }

  private validateStep3(): boolean {
    if (!this.privacyAccepted) {
      this.errorMessage = 'Accept the privacy policy to create your account.';
      return false;
    }
    if (this.captchaInput.trim().toUpperCase() !== this.captchaCode) {
      this.errorMessage = 'Captcha letters do not match. Try again.';
      this.refreshCaptcha();
      return false;
    }
    return true;
  }
}
