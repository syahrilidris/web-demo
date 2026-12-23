import { Component, effect, inject, signal, untracked } from '@angular/core';
import { Location } from '@angular/common';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { DataStateComponent, PageHeaderComponent } from '../../../admission-office/components/page-parts';
import { RevealDirective } from '../../../admission-office/motion/motion.directives';
import { StudentStore } from '../../services/student.store';

@Component({
  selector: 'app-account-security',
  imports: [ToastComponent, RevealDirective, IconComponent, DataStateComponent, PageHeaderComponent],
  templateUrl: './account-security.component.html',
})
export class AccountSecurityComponent {
  readonly store = inject(StudentStore);
  private readonly location = inject(Location);

  readonly firstname = signal('');
  readonly lastname = signal('');
  readonly email = signal('');
  readonly current = signal('');
  readonly changePassword = signal(false);
  readonly next = signal('');
  readonly confirm = signal('');
  readonly showCurrent = signal(false);
  readonly showNext = signal(false);
  readonly submitted = signal(false);
  readonly toast = signal('');

  constructor() {
    this.store.load();
    effect(() => {
      const account = this.store.account();
      if (account) {
        untracked(() => {
          this.firstname.set(account.firstname);
          this.lastname.set(account.lastname);
          this.email.set(account.email);
        });
      }
    });
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  nameInvalid(value: string): boolean {
    return this.submitted() && !/^[A-Za-z0-9 ]+$/.test(value.trim());
  }

  emailInvalid(): boolean {
    return this.submitted() && !/^\S+@\S+\.\S+$/.test(this.email().trim());
  }

  passwordError(): string {
    if (!this.submitted()) {
      return '';
    }
    if (!this.current()) {
      return 'Enter your current password to save changes.';
    }
    if (this.changePassword()) {
      if (this.next().length < 8) {
        return 'The new password needs at least 8 characters.';
      }
      if (this.next() !== this.confirm()) {
        return 'The new passwords do not match.';
      }
    }
    return '';
  }

  back(): void {
    this.location.back();
  }

  save(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    if (this.nameInvalid(this.firstname()) || this.nameInvalid(this.lastname()) || this.emailInvalid() || this.passwordError()) {
      return;
    }
    this.store.saveAccount({ firstname: this.firstname().trim(), lastname: this.lastname().trim(), email: this.email().trim() });
    this.toast.set(this.changePassword() ? 'Your details and password were updated.' : 'Your details were updated.');
    this.current.set('');
    this.next.set('');
    this.confirm.set('');
    this.changePassword.set(false);
    this.submitted.set(false);
  }
}
