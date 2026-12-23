import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APPLICATION_STATUSES, AdmissionApplication, fullName } from '../../models/admission.model';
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

interface Column {
  key: 'increment_id' | 'course' | 'intake' | 'name' | 'td_no';
  label: string;
}

@Component({
  selector: 'app-search-applications',
  imports: [
    RouterLink,
    RevealDirective,
    IconComponent,
    PageHeaderComponent,
    SearchFieldComponent,
    StatusChipComponent,
    DataStateComponent,
    TableFooterComponent,
  ],
  templateUrl: './search-applications.component.html',
})
export class SearchApplicationsComponent {
  readonly store = inject(AdmissionStore);

  readonly columns: Column[] = [
    { key: 'increment_id', label: 'Application #' },
    { key: 'course', label: 'Programme' },
    { key: 'intake', label: 'Intake' },
    { key: 'name', label: 'Applicant name' },
    { key: 'td_no', label: 'Passport #' },
  ];
  readonly statuses = Object.entries(APPLICATION_STATUSES).map(([code, meta]) => ({ code, label: meta.label }));

  readonly query = signal('');
  readonly filters = signal<Record<string, string>>({});
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly selected = signal<ReadonlySet<string>>(new Set());
  readonly format = signal<'CSV' | 'ZIP'>('CSV');
  readonly requested = signal(false);

  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const filters = Object.entries(this.filters()).filter(([, value]) => value.trim());
    return this.store.applications().filter((app) => {
      const all = `${this.columns.map((c) => this.cell(app, c.key)).join(' ')}`.toLowerCase();
      return (
        (!query || all.includes(query)) &&
        filters.every(([key, value]) =>
          key === 'status' ? app.status === value : this.cell(app, key as Column['key']).toLowerCase().includes(value.trim().toLowerCase()),
        )
      );
    });
  });

  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  readonly allVisibleSelected = computed(
    () => this.visible().length > 0 && this.visible().every((app) => this.selected().has(app.increment_id)),
  );

  constructor() {
    this.store.load();
  }

  cell(app: AdmissionApplication, key: Column['key']): string {
    return (key === 'name' ? fullName(app) : app[key]) || '-';
  }

  setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  setFilter(key: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.filters.update((filters) => ({ ...filters, [key]: value }));
    this.page.set(1);
  }

  setFormat(event: Event): void {
    this.format.set((event.target as HTMLSelectElement).value as 'CSV' | 'ZIP');
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  toggle(id: string): void {
    this.requested.set(false);
    this.selected.update((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }

  toggleAll(): void {
    this.requested.set(false);
    const select = !this.allVisibleSelected();
    this.selected.update((current) => {
      const next = new Set(current);
      for (const app of this.visible()) {
        if (select) {
          next.add(app.increment_id);
        } else {
          next.delete(app.increment_id);
        }
      }
      return next;
    });
  }

  download(): void {
    const chosen = this.store.applications().filter((app) => this.selected().has(app.increment_id));
    this.store.requestDownload(chosen, this.format());
    this.selected.set(new Set());
    this.requested.set(true);
  }
}
