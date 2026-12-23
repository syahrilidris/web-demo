import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ModalComponent } from '@shared/components/ui/modal/modal.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IntakeBatch } from '../../models/admission.model';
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

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const EMPTY: IntakeBatch = {
  id: 0,
  batch: '',
  courses: [],
  description: '',
  month: 'September',
  open_date: '',
  close_date: '',
  offer_letter_quota: 20,
  active: true,
  created_at: '',
  updated_at: '',
  linked_applications: 0,
};

@Component({
  selector: 'app-course-intakes',
  imports: [
    DatePipe,
    ModalComponent,
    ToastComponent,
    RevealDirective,
    IconComponent,
    PageHeaderComponent,
    SearchFieldComponent,
    StatusChipComponent,
    DataStateComponent,
    TableFooterComponent,
  ],
  templateUrl: './course-intakes.component.html',
})
export class CourseIntakesComponent {
  readonly store = inject(AdmissionStore);
  readonly months = MONTHS;

  readonly query = signal('');
  readonly newestFirst = signal(true);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  /** The batch being created or edited; `null` when the form is closed. */
  readonly draft = signal<IntakeBatch | null>(null);
  readonly deleting = signal<IntakeBatch | null>(null);
  readonly toast = signal('');

  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const direction = this.newestFirst() ? -1 : 1;
    return this.store
      .batches()
      .filter((b) => !query || `${b.batch} ${b.description} ${b.month}`.toLowerCase().includes(query))
      .sort((a, b) => a.created_at.localeCompare(b.created_at) * direction);
  });

  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  readonly dateError = computed(() => {
    const draft = this.draft();
    return Boolean(draft?.open_date && draft.close_date && draft.close_date < draft.open_date);
  });

  readonly canSave = computed(() => {
    const d = this.draft();
    return Boolean(d && d.batch.trim() && d.courses.length && d.open_date && d.close_date && d.offer_letter_quota > 0 && !this.dateError());
  });

  constructor() {
    this.store.load();
  }

  setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  create(): void {
    this.draft.set({ ...EMPTY });
  }

  edit(batch: IntakeBatch): void {
    this.draft.set({ ...batch, courses: [...batch.courses] });
  }

  set<K extends keyof IntakeBatch>(key: K, value: IntakeBatch[K]): void {
    this.draft.update((d) => (d ? { ...d, [key]: value } : d));
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  toggleCourse(course: string): void {
    const courses = this.draft()?.courses ?? [];
    this.set('courses', courses.includes(course) ? courses.filter((c) => c !== course) : [...courses, course]);
  }

  save(event: Event): void {
    event.preventDefault();
    const draft = this.draft();
    if (!draft || !this.canSave()) {
      return;
    }
    this.store.saveBatch({ ...draft, batch: draft.batch.trim() });
    this.toast.set(draft.id ? 'Batch updated.' : 'Batch created.');
    this.draft.set(null);
  }

  confirmDelete(): void {
    const batch = this.deleting();
    if (batch) {
      this.store.deleteBatch(batch.id);
      this.toast.set('Batch deleted.');
      this.deleting.set(null);
    }
  }
}
