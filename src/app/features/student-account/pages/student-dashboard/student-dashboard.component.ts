import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent, IconName } from '../../../admission-office/components/icon.component';
import { WelcomeBannerComponent } from '../../../admission-office/components/welcome-banner.component';
import { DataStateComponent } from '../../../admission-office/components/page-parts';
import { CountUpDirective, RevealDirective } from '../../../admission-office/motion/motion.directives';
import { StudentStore } from '../../services/student.store';

const RING = 2 * Math.PI * 42;

@Component({
  selector: 'app-student-dashboard',
  imports: [RouterLink, RevealDirective, CountUpDirective, IconComponent, DataStateComponent, WelcomeBannerComponent],
  templateUrl: './student-dashboard.component.html',
})
export class StudentDashboardComponent {
  readonly store = inject(StudentStore);

  readonly ring = RING;
  readonly offset = computed(() => RING * (1 - this.store.percent() / 100));

  readonly kyc = computed(() => {
    switch (this.store.account()?.kyc_status) {
      case 'verified':
        return 'Profile verified';
      case 'pending':
        return 'Verification pending';
      default:
        return 'Verification required';
    }
  });

  readonly tiles = computed<{ label: string; value: number; link: string; linkLabel: string; icon: IconName }[]>(() => [
    { label: 'Active applications', value: this.store.activeApplications(), link: '/customer/applications', linkLabel: 'View applications', icon: 'applications' },
    { label: 'Available credits', value: this.store.balance(), link: '/customer/credits', linkLabel: 'Manage credits', icon: 'wallet' },
    {
      label: 'Unread messages',
      value: this.store.unreadMessages(),
      link: '/customer/enquiries',
      linkLabel: this.store.unreadMessages() ? 'Read messages' : "You're all caught up",
      icon: 'message',
    },
  ]);

  readonly addresses = computed(() => {
    const a = this.store.addresses();
    return [
      { label: 'Default billing address', address: a?.billing },
      { label: 'Default shipping address', address: a?.shipping },
    ];
  });

  constructor() {
    this.store.load();
  }

  glow(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--x', `${event.clientX - box.left}px`);
    el.style.setProperty('--y', `${event.clientY - box.top}px`);
  }
}
