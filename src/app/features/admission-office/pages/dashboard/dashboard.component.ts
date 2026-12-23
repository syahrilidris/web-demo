import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import gsap from 'gsap';
import { APPLICATION_STATUSES, fullName } from '../../models/admission.model';
import { AdmissionStore } from '../../services/admission.store';
import { CountUpDirective, GrowDirective, RevealDirective } from '../../motion/motion.directives';
import { IconComponent, IconName } from '../../components/icon.component';
import { WelcomeBannerComponent } from '../../components/welcome-banner.component';
import { DataStateComponent, StatusChipComponent } from '../../components/page-parts';

const PENDING = ['c_ihe_ready', 'c_additional_info', 'c_ihe_supported', 'c_ihe_supported_conditional'];
const MONTHS_SHOWN = 6;

@Component({
  selector: 'app-dashboard',
  imports: [
    DatePipe,
    RouterLink,
    RevealDirective,
    GrowDirective,
    CountUpDirective,
    IconComponent,
    DataStateComponent,
    StatusChipComponent,
    WelcomeBannerComponent,
  ],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  readonly store = inject(AdmissionStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion?: gsap.MatchMedia;

  readonly fullName = fullName;
  readonly today = new Date();
  readonly greeting = this.today.getHours() < 12 ? 'Good morning' : this.today.getHours() < 18 ? 'Good afternoon' : 'Good evening';
  /** Column under the pointer or keyboard focus. */
  readonly activeMonth = signal<number | null>(null);

  readonly pending = computed(() => this.store.applications().filter((a) => PENDING.includes(a.status)).length);
  readonly unread = computed(() => this.store.threads().reduce((sum, t) => sum + t.unread, 0));

  readonly openIntakes = computed(() => {
    const today = this.today.toISOString().slice(0, 10);
    return this.store
      .batches()
      .filter((b) => b.active && b.close_date >= today)
      .sort((a, b) => a.close_date.localeCompare(b.close_date))
      .map((b) => ({
        ...b,
        daysLeft: Math.ceil((new Date(b.close_date).getTime() - this.today.getTime()) / 86_400_000),
        used: Math.min(100, (b.linked_applications / b.offer_letter_quota) * 100),
      }));
  });

  readonly tiles = computed<{ label: string; value: number; note: string; icon: IconName; link: string }[]>(() => [
    { label: 'Total applications', value: this.store.applications().length, note: 'All received', icon: 'applications', link: '/admission-office/applications' },
    { label: 'Pending decision', value: this.pending(), note: 'Waiting on your office', icon: 'clock', link: '/admission-office/applications' },
    { label: 'Unread messages', value: this.unread(), note: 'From applicants', icon: 'message', link: '/admission-office/enquiries' },
    { label: 'Open intakes', value: this.openIntakes().length, note: 'Accepting applications', icon: 'calendar', link: '/admission-office/intakes' },
  ]);

  /** Applications per month, ending with the month of the newest application. */
  readonly monthly = computed(() => {
    const dates = this.store.applications().map((a) => new Date(a.created_at));
    if (!dates.length) {
      return { columns: [], ticks: [], max: 0 };
    }
    const newest = new Date(Math.max(...dates.map((d) => d.getTime())));
    const columns = Array.from({ length: MONTHS_SHOWN }, (_, i) => {
      const month = new Date(newest.getFullYear(), newest.getMonth() - (MONTHS_SHOWN - 1 - i), 1);
      const count = dates.filter((d) => d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth()).length;
      return { month, count };
    });
    const step = Math.max(1, Math.ceil(Math.max(...columns.map((c) => c.count)) / 4));
    const max = step * 4;
    return { columns, max, ticks: [4, 3, 2, 1, 0].map((n) => n * step) };
  });

  /** One fixed colour per status, so a status keeps its colour whatever its rank. */
  readonly statusColor: Record<string, string> = {
    c_offer_accepted: "#34d399",
    c_ihe_ready: "#60a5fa",
    c_ihe_offer_issued: "#a78bfa",
    c_complete_superseded: "#94a3b8",
    c_ihe_supported: "#2dd4bf",
    c_ihe_supported_conditional: "#fbbf24",
    c_additional_info: "#fb923c",
    c_pending_offer_acceptance: "#38bdf8",
    c_ihe_rejected: "#f87171",
  };

  readonly pipeline = computed(() => {
    const apps = this.store.applications();
    const rows = Object.entries(APPLICATION_STATUSES)
      .map(([code, meta]) => ({ code, label: meta.label, count: apps.filter((a) => a.status === code).length }))
      .filter((row) => row.count > 0)
      .sort((a, b) => b.count - a.count);
    const max = rows[0]?.count ?? 1;
    return rows.map((row) => ({ ...row, width: (row.count / max) * 100 }));
  });

  readonly recent = computed(() =>
    [...this.store.applications()].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5),
  );

  constructor() {
    this.store.load();
  }

  ngAfterViewInit(): void {
    this.motion = gsap.matchMedia(this.host.nativeElement);
    this.motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-orb]').forEach((orb, i) => {
        gsap.to(orb, {
          x: i % 2 ? -40 : 34,
          y: i % 2 ? 22 : -26,
          scale: 1.15,
          duration: 6 + i * 1.5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.motion?.revert();
  }

  /** Pointer position for the soft highlight that follows the mouse across a tile. */
  glow(event: MouseEvent): void {
    const tile = event.currentTarget as HTMLElement;
    const box = tile.getBoundingClientRect();
    tile.style.setProperty('--x', `${event.clientX - box.left}px`);
    tile.style.setProperty('--y', `${event.clientY - box.top}px`);
  }
}
