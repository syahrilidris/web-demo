import { Component, computed, inject, signal } from '@angular/core';
import { ModalComponent } from '@shared/components/ui/modal/modal.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { DataStateComponent, PageHeaderComponent } from '../../../admission-office/components/page-parts';
import { RevealDirective } from '../../../admission-office/motion/motion.directives';
import { Address } from '../../models/student.model';
import { COUNTRIES } from '../../profile-sections';
import { StudentStore } from '../../services/student.store';

type Target = { kind: 'billing' | 'shipping' } | { kind: 'additional'; id?: string };

const FIELDS: { key: keyof Address; label: string; required: boolean; wide?: boolean }[] = [
  { key: 'firstname', label: 'First name', required: true },
  { key: 'lastname', label: 'Last name', required: true },
  { key: 'street', label: 'Street address', required: true, wide: true },
  { key: 'city', label: 'City', required: true },
  { key: 'postcode', label: 'Postcode', required: true },
  { key: 'region', label: 'State / region', required: false },
  { key: 'telephone', label: 'Telephone', required: true },
];

@Component({
  selector: 'app-address-book',
  imports: [ModalComponent, ToastComponent, RevealDirective, IconComponent, DataStateComponent, PageHeaderComponent],
  templateUrl: './address-book.component.html',
})
export class AddressBookComponent {
  readonly store = inject(StudentStore);

  readonly fields = FIELDS;
  readonly countries = COUNTRIES;

  readonly defaults = computed(() => {
    const a = this.store.addresses();
    return [
      { kind: 'billing' as const, title: 'Default billing address', action: 'Change billing address', icon: 'wallet' as const, address: a?.billing },
      { kind: 'shipping' as const, title: 'Default shipping address', action: 'Change shipping address', icon: 'download' as const, address: a?.shipping },
    ];
  });

  readonly target = signal<Target | null>(null);
  readonly draft = signal<Address | null>(null);
  readonly submitted = signal(false);
  readonly toast = signal('');

  constructor() {
    this.store.load();
  }

  open(target: Target, address?: Address): void {
    this.submitted.set(false);
    this.target.set(target);
    this.draft.set(address ? { ...address } : { firstname: '', lastname: '', street: '', city: '', postcode: '', region: '', country: 'Malaysia', telephone: '' });
  }

  set(key: keyof Address, value: string): void {
    this.draft.update((draft) => (draft ? { ...draft, [key]: value } : draft));
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  invalid(key: keyof Address, required: boolean): boolean {
    return this.submitted() && required && !this.draft()?.[key]?.trim();
  }

  title(): string {
    const target = this.target();
    if (!target) {
      return '';
    }
    if (target.kind === 'additional') {
      return target.id ? 'Edit address' : 'Add new address';
    }
    return target.kind === 'billing' ? 'Change billing address' : 'Change shipping address';
  }

  save(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const draft = this.draft();
    const target = this.target();
    if (!draft || !target || FIELDS.some((f) => f.required && !draft[f.key].trim())) {
      return;
    }
    if (target.kind === 'additional') {
      this.store.saveAdditionalAddress(draft, target.id);
    } else {
      this.store.saveAddress(target.kind, draft);
    }
    this.target.set(null);
    this.toast.set('Address saved.');
  }

  remove(id: string): void {
    this.store.removeAdditionalAddress(id);
    this.toast.set('Address removed.');
  }
}
