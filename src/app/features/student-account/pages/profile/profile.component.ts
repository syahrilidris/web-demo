import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { DataStateComponent, PageHeaderComponent } from '../../../admission-office/components/page-parts';
import { RevealDirective } from '../../../admission-office/motion/motion.directives';
import { ProfileValues, ValueSection } from '../../models/student.model';
import { FieldDef, PHONE_CODES, SECTIONS, missingFields, sectionDef, visibleFields } from '../../profile-sections';
import { StudentStore } from '../../services/student.store';
import { AcademicEntriesComponent } from './academic-entries.component';
import { HealthFormComponent } from './health-form.component';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, ToastComponent, RevealDirective, IconComponent, DataStateComponent, PageHeaderComponent, AcademicEntriesComponent, HealthFormComponent],
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  readonly store = inject(StudentStore);
  private readonly router = inject(Router);

  readonly sections = SECTIONS;
  readonly phoneCodes = PHONE_CODES;

  readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('section') ?? 'passport')), { initialValue: 'passport' });
  readonly def = computed(() => sectionDef(this.id()));
  readonly index = computed(() => SECTIONS.findIndex((s) => s.id === this.id()));
  readonly previous = computed(() => SECTIONS[this.index() - 1]);
  readonly next = computed(() => SECTIONS[this.index() + 1]);

  /** Answers being edited; saved to the store on Save or Next. */
  readonly values = signal<ProfileValues>({});
  readonly submitted = signal(false);
  readonly fileErrors = signal<Record<string, string>>({});
  readonly toast = signal('');

  readonly fields = computed(() => {
    const def = this.def();
    return def ? visibleFields(def, this.values()) : [];
  });
  readonly missing = computed(() => {
    const def = this.def();
    return new Set(def ? missingFields(def, this.values()).map((field) => field.code) : []);
  });
  readonly hasForm = computed(() => this.id() !== 'academic' && this.id() !== 'health' && !!this.def());

  constructor() {
    this.store.load();
    effect(() => {
      const id = this.id();
      const profile = this.store.profile();
      if (!profile || id === 'academic' || !sectionDef(id)) {
        return;
      }
      untracked(() => {
        this.values.set({ ...profile[id as ValueSection] });
        this.submitted.set(false);
        this.fileErrors.set({});
      });
    });
  }

  set(code: string, value: string): void {
    this.values.update((values) => ({ ...values, [code]: value }));
  }

  text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  /** Phones are stored as one value, `+94 771234567`. */
  phoneCode(code: string): string {
    const value = this.values()[code] ?? '';
    return value.startsWith('+') ? value.split(' ')[0] : '+60';
  }

  phoneNumber(code: string): string {
    const value = this.values()[code] ?? '';
    return value.startsWith('+') ? value.split(' ').slice(1).join(' ') : value;
  }

  setPhone(code: string, part: 'code' | 'number', value: string): void {
    const dial = part === 'code' ? value : this.phoneCode(code);
    const number = part === 'number' ? value : this.phoneNumber(code);
    this.set(code, number ? `${dial} ${number}` : '');
    if (!number && part === 'code') {
      this.set(code, '');
    }
  }

  pickFile(field: FieldDef, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    const allowed = (field.accept ?? '').split(',').filter(Boolean);
    const extension = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (allowed.length && !allowed.includes(extension)) {
      this.fileErrors.update((errors) => ({ ...errors, [field.code]: `Only ${field.accept} files are accepted.` }));
      return;
    }
    this.fileErrors.update((errors) => ({ ...errors, [field.code]: '' }));
    this.set(field.code, file.name);
  }

  removeFile(code: string): void {
    this.set(code, '');
  }

  save(): boolean {
    this.submitted.set(true);
    const id = this.id();
    if (id === 'academic') {
      return true;
    }
    this.store.saveSection(id as ValueSection, this.values());
    return true;
  }

  onSave(): void {
    this.save();
    this.toast.set(this.missing().size ? 'Saved. Some required fields are still empty.' : 'Saved.');
  }

  goNext(): void {
    const next = this.next();
    this.save();
    if (next) {
      void this.router.navigate(['/customer/profile', next.id]);
    }
  }
}
