import { Component, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { DataStateComponent, PageHeaderComponent } from '../../../admission-office/components/page-parts';
import { RevealDirective } from '../../../admission-office/motion/motion.directives';
import { StudentStore } from '../../services/student.store';

@Component({
  selector: 'app-email-preferences',
  imports: [RouterLink, ToastComponent, RevealDirective, IconComponent, DataStateComponent, PageHeaderComponent],
  template: `
    <div class="space-y-5">
      <ao-page-header heading="Marketing emails" subtitle="Manage your email preferences and stay updated." />

      <ao-state [state]="store.state()" (retry)="store.load()">
        <div class="space-y-5">
          <section aoReveal class="ao-card overflow-hidden">
            <div class="p-5 sm:p-6">
              <h2 class="text-base font-semibold text-gray-900 dark:text-white">Email preferences</h2>

              <div class="mt-4 rounded-2xl bg-brand-50 p-5 dark:bg-brand-500/10">
                <div class="flex items-start gap-4">
                  <button
                    type="button"
                    role="switch"
                    class="relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors"
                    [class]="subscribed() ? 'bg-brand-500' : 'bg-gray-300 dark:bg-white/20'"
                    [attr.aria-checked]="subscribed()"
                    aria-labelledby="newsletter-label"
                    (click)="subscribed.set(!subscribed())"
                  >
                    <span class="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform" [class.translate-x-5]="subscribed()"></span>
                  </button>
                  <div>
                    <h3 id="newsletter-label" class="text-sm font-semibold text-gray-900 dark:text-white">Subscribe to marketing emails</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-300">Stay informed about new programmes, application deadlines, scholarship opportunities and updates from Malaysian institutions.</p>
                    <p class="mt-4 text-sm font-semibold text-gray-900 dark:text-white">You will receive:</p>
                    <ul class="mt-2 space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
                      @for (item of benefits; track item) {
                        <li class="flex items-center gap-2"><ao-icon name="check" class="!size-4 text-success-600" /> {{ item }}</li>
                      }
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <footer class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/60 px-5 py-4 dark:border-white/10 dark:bg-white/[0.02] sm:px-6">
              <span class="text-xs text-gray-500">You can update your preferences at any time.</span>
              <button type="button" class="ao-btn-primary" [disabled]="subscribed() === store.subscribed()" (click)="save()">Save preferences</button>
            </footer>
          </section>

          <section aoReveal="1" class="ao-card flex items-start gap-3 p-5">
            <ao-icon name="shield" class="mt-0.5 text-brand-500" />
            <div>
              <h2 class="text-sm font-semibold text-gray-900 dark:text-white">Privacy &amp; data protection</h2>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                Your email will never be shared with third parties. For more information, please review our
                <a routerLink="/privacy-policy" class="font-medium text-brand-600 underline-offset-2 hover:underline dark:text-brand-300">Privacy Policy</a>.
              </p>
            </div>
          </section>
        </div>
      </ao-state>
    </div>

    <app-toast [message]="toast()" (dismissed)="toast.set('')" />
  `,
})
export class EmailPreferencesComponent {
  readonly store = inject(StudentStore);

  readonly benefits = ['Monthly newsletter with education updates', 'New programme announcements', 'Scholarship and financial aid opportunities', 'Application tips and deadlines'];

  readonly subscribed = signal(false);
  readonly toast = signal('');

  constructor() {
    this.store.load();
    effect(() => {
      const value = this.store.subscribed();
      untracked(() => this.subscribed.set(value));
    });
  }

  save(): void {
    this.store.setSubscribed(this.subscribed());
    this.toast.set(this.subscribed() ? 'You are subscribed to marketing emails.' : 'You are unsubscribed from marketing emails.');
  }
}
