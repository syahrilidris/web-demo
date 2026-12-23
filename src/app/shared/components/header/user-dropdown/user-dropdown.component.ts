import { Component, Input, computed, inject } from '@angular/core';
import { DropdownComponent } from '../../ui/dropdown/dropdown.component';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { StudentStore } from '@features/student-account/services/student.store';
import { OpenMageService } from '../../../services/openmage.service';

@Component({
  selector: 'app-user-dropdown',
  templateUrl: './user-dropdown.component.html',
  imports:[CommonModule,RouterModule,DropdownComponent]
})
export class UserDropdownComponent {
  /** Avatar only, for the narrow sidebar. */
  @Input() compact = false;
  /** Opens below the avatar, for the top header on public pages. */
  @Input() header = false;
  isOpen = false;

  private readonly auth = inject(AuthService);
  private readonly student = inject(StudentStore);
  protected readonly isStudent = this.auth.homePath() === '/customer';

  /** Signed-in student's details from their account; institute users show the office. */
  readonly displayName = computed(() => (this.isStudent ? this.student.fullName() : 'Admission Office'));
  readonly displayEmail = computed(() => (this.isStudent ? this.student.account()?.email ?? '-' : '-'));
  readonly firstName = computed(() => (this.isStudent ? this.student.account()?.firstname ?? '-' : 'Admission Office'));
  readonly initials = computed(() => {
    const name = this.displayName();
    const letters = name.split(' ').filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    return letters || '?';
  });

  /** Profile completion for the bar; null until the student's account has loaded. */
  readonly percent = computed(() => (this.isStudent && this.student.state() === 'ready' ? this.student.percent() : null));

  constructor(
    private openMageService: OpenMageService,
    private router: Router
  ) {
    if (this.isStudent) {
      this.student.load();
    }
  }

  toggleDropdown() {
    this.isOpen = !this.isOpen;
  }

  closeDropdown() {
    this.isOpen = false;
  }

  /**
   * Logout from OpenMage and redirect to signin
   */
  logout() {
    this.openMageService.logout();
    this.closeDropdown();
    this.router.navigate(['/signin']);
  }
}