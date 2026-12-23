import { DatePipe, DecimalPipe, Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastComponent } from '@shared/components/toast/toast.component';
import {
  APPLICATION_STATUSES,
  AdmissionApplication,
  NEXT_STATUSES,
  fullName,
  totalPayable,
} from '../../models/admission.model';
import { AdmissionStore } from '../../services/admission.store';
import { RevealDirective } from '../../motion/motion.directives';
import { IconComponent } from '../../components/icon.component';
import {
  DataStateComponent,
  PageHeaderComponent,
  SearchFieldComponent,
  StatusChipComponent,
  TableFooterComponent,
} from '../../components/page-parts';

const TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'application_form', label: 'Application form' },
  { id: 'documents', label: 'Documents' },
  { id: 'application_issues', label: 'Application issues' },
  { id: 'status_update', label: 'Status update' },
  { id: 'status_history', label: 'Status history' },
] as const;

type TabId = (typeof TABS)[number]['id'];

@Component({
  selector: 'app-process-applications',
  imports: [
    DatePipe,
    DecimalPipe,
    ToastComponent,
    RevealDirective,
    IconComponent,
    PageHeaderComponent,
    SearchFieldComponent,
    StatusChipComponent,
    DataStateComponent,
    TableFooterComponent,
  ],
  templateUrl: './process-applications.component.html',
})
export class ProcessApplicationsComponent {
  readonly store = inject(AdmissionStore);
  private readonly location = inject(Location);

  /** The student account reuses this page: no status update or issue creation, and its own address. */
  private readonly routeData = inject(ActivatedRoute).snapshot.data;
  readonly isStudent = this.routeData['role'] === 'student';
  private readonly base: string = this.routeData['base'] ?? '/admission-office/applications';
  readonly tabs = this.isStudent ? TABS.filter((tab) => tab.id !== 'status_update') : TABS;
  readonly statuses = Object.entries(APPLICATION_STATUSES).map(([code, meta]) => ({ code, label: meta.label }));
  readonly nextStatuses = this.statuses.filter((s) => NEXT_STATUSES.includes(s.code));
  readonly fullName = fullName;
  readonly total = totalPayable;

  readonly query = signal('');
  readonly statusFilter = signal('');
  readonly page = signal(1);
  readonly pageSize = signal(5);
  readonly tab = signal<TabId>('summary');
  /** `''` means the detail panel was closed by the user; `null` follows the first result. */
  readonly selectedId = signal<string | null>(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  // Status update form
  readonly nextStatus = signal('');
  readonly comment = signal('');
  readonly notifyStudent = signal(true);
  readonly offerUrl = signal('');
  readonly offerFile = signal('');
  readonly expiresAt = signal('');

  // New issue form
  readonly issueSubject = signal('');
  readonly issueMessage = signal('');

  readonly toast = signal('');

  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const status = this.statusFilter();
    return this.store
      .applications()
      .filter((app) => !status || app.status === status)
      .filter((app) => !query || `${app.increment_id} ${app.course} ${fullName(app)}`.toLowerCase().includes(query));
  });

  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  readonly selected = computed<AdmissionApplication | undefined>(() => {
    const id = this.selectedId();
    if (id === null) {
      return this.visible()[0];
    }
    return this.store.applications().find((app) => app.increment_id === id);
  });

  readonly issuingOffer = computed(() => this.nextStatus() === 'c_ihe_offer_issued');

  /** Offer letters need a PDF or a URL (not both) and an expiry date. */
  readonly canUpdate = computed(() => {
    if (!this.nextStatus()) {
      return false;
    }
    return !this.issuingOffer() || (Boolean(this.offerUrl().trim()) !== Boolean(this.offerFile()) && Boolean(this.expiresAt()));
  });

  readonly formSections = computed(() => {
    const app = this.selected();
    if (!app) {
      return [];
    }
    return [
      {
        title: 'Passport',
        fields: [
          { label: 'First name', value: app.firstname },
          { label: 'Last name', value: app.lastname },
          { label: 'Passport number', value: app.td_no },
          { label: 'Nationality', value: app.nationality },
        ],
      },
      {
        title: 'Contact',
        fields: [
          { label: 'Email', value: app.email },
          { label: 'Telephone', value: app.telephone },
          { label: 'Address', value: `${app.street}, ${app.city} ${app.postcode}` },
          { label: 'Country', value: app.country },
        ],
      },
    ];
  });

  constructor() {
    this.store.load();
  }

  setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  setStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  select(id: string): void {
    this.selectedId.set(id);
    this.tab.set('summary');
    this.resetForms();
    this.location.replaceState(`${this.base}/${id}`);
  }

  close(): void {
    this.selectedId.set('');
    this.location.replaceState(this.base);
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  setOfferFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.offerFile.set(file?.name.toLowerCase().endsWith('.pdf') ? file.name : '');
  }

  updateStatus(event: Event, id: string): void {
    event.preventDefault();
    if (!this.canUpdate()) {
      return;
    }
    this.store.updateStatus(id, this.nextStatus(), this.comment().trim());
    this.toast.set(this.notifyStudent() ? 'Status updated. The student will be notified.' : 'Status updated.');
    this.resetForms();
    this.tab.set('status_history');
  }

  createIssue(event: Event, id: string): void {
    event.preventDefault();
    const subject = this.issueSubject().trim();
    const message = this.issueMessage().trim();
    if (!subject || !message) {
      return;
    }
    this.store.addIssue(id, { subject, message, state: 'NEW', created_at: new Date().toISOString() });
    this.issueSubject.set('');
    this.issueMessage.set('');
    this.toast.set('Issue sent to the student.');
  }

  openDocument(name: string): void {
    this.toast.set(`${name}: document files are not part of the mock data yet.`);
  }

  private resetForms(): void {
    this.nextStatus.set('');
    this.comment.set('');
    this.offerUrl.set('');
    this.offerFile.set('');
    this.expiresAt.set('');
    this.notifyStudent.set(true);
    this.issueSubject.set('');
    this.issueMessage.set('');
  }
}
