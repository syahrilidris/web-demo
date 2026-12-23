import { Component, computed, inject, signal } from '@angular/core';
import { ModalComponent } from '@shared/components/ui/modal/modal.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { AcademicEntry } from '../../models/student.model';
import { COUNTRIES, EDUCATION_LEVELS, entryComplete } from '../../profile-sections';
import { StudentStore } from '../../services/student.store';

const CERT_TYPES = ['.pdf', '.jpg', '.jpeg', '.png'];

const blank = (): AcademicEntry => ({
  id: '',
  education_level: '',
  country_id: '',
  institute_name: '',
  institute_address: '',
  institute_email: '',
  start_year: '',
  end_year: '',
  programme: '',
  cgpa_value: '',
  cgpa_scale: '',
  subjects: [{ subject: '', grade: '' }],
  certificates: [],
});

/** The repeatable academic entries, added and edited in a dialog. */
@Component({
  selector: 'app-academic-entries',
  imports: [ModalComponent, ToastComponent, IconComponent],
  host: { class: 'block' },
  templateUrl: './academic-entries.component.html',
})
export class AcademicEntriesComponent {
  private readonly store = inject(StudentStore);

  readonly levels = EDUCATION_LEVELS;
  readonly countries = COUNTRIES;

  readonly entries = computed(() => this.store.profile()?.academic.entries ?? []);
  readonly draft = signal<AcademicEntry | null>(null);
  readonly deleting = signal<AcademicEntry | null>(null);
  readonly submitted = signal(false);
  readonly fileError = signal('');
  readonly toast = signal('');

  readonly valid = computed(() => {
    const draft = this.draft();
    return !!draft && entryComplete(draft);
  });

  add(): void {
    this.submitted.set(false);
    this.fileError.set('');
    this.draft.set(blank());
  }

  edit(entry: AcademicEntry): void {
    this.submitted.set(false);
    this.fileError.set('');
    this.draft.set({ ...entry, subjects: entry.subjects.map((s) => ({ ...s })), certificates: [...entry.certificates] });
  }

  set<K extends keyof AcademicEntry>(key: K, value: AcademicEntry[K]): void {
    this.draft.update((draft) => (draft ? { ...draft, [key]: value } : draft));
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  empty(value: string): boolean {
    return this.submitted() && !value?.trim();
  }

  setSubject(index: number, key: 'subject' | 'grade', value: string): void {
    this.draft.update((draft) => (draft ? { ...draft, subjects: draft.subjects.map((s, i) => (i === index ? { ...s, [key]: value } : s)) } : draft));
  }

  addSubject(): void {
    this.draft.update((draft) => (draft ? { ...draft, subjects: [...draft.subjects, { subject: '', grade: '' }] } : draft));
  }

  removeSubject(index: number): void {
    this.draft.update((draft) => (draft ? { ...draft, subjects: draft.subjects.filter((_, i) => i !== index) } : draft));
  }

  addCertificate(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    if (!CERT_TYPES.includes(`.${file.name.split('.').pop()?.toLowerCase()}`)) {
      this.fileError.set(`Only ${CERT_TYPES.join(', ')} files are accepted.`);
      return;
    }
    this.fileError.set('');
    this.set('certificates', [...(this.draft()?.certificates ?? []), file.name]);
  }

  removeCertificate(index: number): void {
    this.set('certificates', (this.draft()?.certificates ?? []).filter((_, i) => i !== index));
  }

  save(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const draft = this.draft();
    if (!draft || !this.valid()) {
      return;
    }
    const entries = this.entries();
    this.store.saveAcademic(draft.id ? entries.map((e) => (e.id === draft.id ? draft : e)) : [{ ...draft, id: `ac${Date.now()}` }, ...entries]);
    this.draft.set(null);
    this.toast.set('Academic entry saved.');
  }

  confirmDelete(): void {
    const entry = this.deleting();
    if (entry) {
      this.store.saveAcademic(this.entries().filter((e) => e.id !== entry.id));
      this.toast.set('Academic entry removed.');
    }
    this.deleting.set(null);
  }
}
