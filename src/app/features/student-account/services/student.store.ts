import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Address, AcademicEntry, CreditEntry, ProfileValues, StudentAccount, StudentData, ValueSection } from '../models/student.model';
import { SECTIONS, SectionId, sectionComplete } from '../profile-sections';

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';

/** The signed-in student's mock account. Edits last until the page is reloaded. */
@Injectable({ providedIn: 'root' })
export class StudentStore {
  private readonly http = inject(HttpClient);

  readonly state = signal<LoadState>('idle');
  private readonly data = signal<StudentData | null>(null);

  readonly account = computed(() => this.data()?.account);
  readonly profile = computed(() => this.data()?.profile);
  readonly addresses = computed(() => this.data()?.addresses);
  readonly history = computed(() => this.data()?.credits_history ?? []);
  readonly subscribed = computed(() => this.data()?.newsletter.subscribed ?? false);
  readonly activeApplications = computed(() => this.data()?.active_applications ?? 0);
  readonly unreadMessages = computed(() => this.data()?.unread_messages ?? 0);

  readonly fullName = computed(() => {
    const account = this.account();
    return account ? `${account.firstname} ${account.lastname}` : '-';
  });

  readonly balance = computed(() => this.history()[0]?.balance ?? 0);
  readonly creditsAdded = computed(() => this.history().filter((e) => e.kind === 'topup').reduce((sum, e) => sum + e.credits, 0));
  readonly creditsUsed = computed(() => -this.history().filter((e) => e.kind !== 'topup').reduce((sum, e) => sum + e.credits, 0));

  /** Per-section completion, in wizard order. */
  readonly sections = computed(() => {
    const profile = this.profile();
    return SECTIONS.map((section) => ({ ...section, complete: profile ? sectionComplete(section.id, profile) : false }));
  });
  readonly completedCount = computed(() => this.sections().filter((s) => s.complete).length);
  readonly percent = computed(() => Math.round((this.completedCount() / SECTIONS.length) * 100));

  load(): void {
    if (this.state() === 'loading' || this.state() === 'ready') {
      return;
    }
    this.state.set('loading');
    this.http.get<StudentData>('content/student/student.json').subscribe({
      next: (data) => {
        this.data.set(data);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  private patch(change: (data: StudentData) => StudentData): void {
    this.data.update((data) => (data ? change(data) : data));
  }

  saveSection(id: Exclude<SectionId, 'academic'>, values: ProfileValues): void {
    this.patch((data) => ({ ...data, profile: { ...data.profile, [id as ValueSection]: values } }));
  }

  saveAcademic(entries: AcademicEntry[]): void {
    this.patch((data) => ({ ...data, profile: { ...data.profile, academic: { entries } } }));
  }

  saveAccount(change: Pick<StudentAccount, 'firstname' | 'lastname' | 'email'>): void {
    this.patch((data) => ({ ...data, account: { ...data.account, ...change } }));
  }

  saveAddress(target: 'billing' | 'shipping', address: Address): void {
    this.patch((data) => ({ ...data, addresses: { ...data.addresses, [target]: address } }));
  }

  saveAdditionalAddress(address: Address, id?: string): void {
    this.patch((data) => {
      const list = data.addresses.additional;
      const additional = id
        ? list.map((a) => (a.id === id ? { ...address, id } : a))
        : [...list, { ...address, id: `ad${Date.now()}` }];
      return { ...data, addresses: { ...data.addresses, additional } };
    });
  }

  removeAdditionalAddress(id: string): void {
    this.patch((data) => ({ ...data, addresses: { ...data.addresses, additional: data.addresses.additional.filter((a) => a.id !== id) } }));
  }

  setSubscribed(subscribed: boolean): void {
    this.patch((data) => ({ ...data, newsletter: { subscribed } }));
  }

  /** Mock purchase: the payment gateway is out of scope, so credits are added straight away. */
  buyCredits(count: number): void {
    this.patch((data) => {
      const entry: CreditEntry = {
        id: `cr${Date.now()}`,
        date: new Date().toISOString(),
        kind: 'topup',
        description: `Credit top-up (${count} ${count === 1 ? 'credit' : 'credits'})`,
        reference: `TOPUP-${String(data.credits_history.filter((e) => e.kind === 'topup').length + 1).padStart(4, '0')}`,
        credits: count,
        balance: (data.credits_history[0]?.balance ?? 0) + count,
      };
      return { ...data, credits_history: [entry, ...data.credits_history] };
    });
  }
}
