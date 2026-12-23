import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DownloadRequest, fullName, StatusTone } from '../../models/admission.model';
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

const STATES: Record<DownloadRequest['state'], { label: string; tone: StatusTone }> = {
  processing: { label: 'Processing', tone: 'warning' },
  ready: { label: 'Ready', tone: 'success' },
  expired: { label: 'Expired', tone: 'neutral' },
};

@Component({
  selector: 'app-download-requests',
  imports: [
    DatePipe,
    RouterLink,
    RevealDirective,
    IconComponent,
    PageHeaderComponent,
    SearchFieldComponent,
    StatusChipComponent,
    DataStateComponent,
    TableFooterComponent,
  ],
  templateUrl: './download-requests.component.html',
})
export class DownloadRequestsComponent {
  readonly store = inject(AdmissionStore);
  readonly states = STATES;

  readonly query = signal('');
  readonly date = signal('');
  readonly page = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const date = this.date();
    return this.store
      .downloads()
      .filter((item) => (!query || item.name.toLowerCase().includes(query)) && (!date || localDay(item.requested_at) === date));
  });

  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  constructor() {
    this.store.load();
  }

  setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  setDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  /** Builds a CSV of the mock records. ZIP jobs also deliver the CSV until there is an API. */
  save(item: DownloadRequest): void {
    const rows = this.store
      .applications()
      .filter((app) => item.application_ids.includes(app.increment_id))
      .map((app) => [app.increment_id, app.course, app.intake, fullName(app), app.td_no]);
    const csv = [['Application #', 'Programme', 'Intake', 'Applicant name', 'Passport #'], ...rows]
      .map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.name}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}

function localDay(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
