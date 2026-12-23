import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { DataStateComponent, PageHeaderComponent, TableFooterComponent } from '../../../admission-office/components/page-parts';
import { CountUpDirective, RevealDirective } from '../../../admission-office/motion/motion.directives';
import { CreditKind } from '../../models/student.model';
import { StudentStore } from '../../services/student.store';

type Filter = 'all' | CreditKind;

@Component({
  selector: 'app-application-credits',
  imports: [DatePipe, RouterLink, ToastComponent, RevealDirective, CountUpDirective, IconComponent, DataStateComponent, PageHeaderComponent, TableFooterComponent],
  templateUrl: './application-credits.component.html',
})
export class ApplicationCreditsComponent {
  readonly store = inject(StudentStore);

  readonly filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'topup', label: 'Top-ups' },
    { id: 'application', label: 'Applications' },
    { id: 'adjustment', label: 'Adjustments' },
  ];
  readonly packs = [1, 2, 3, 4, 5];

  readonly count = signal(1);
  readonly filter = signal<Filter>('all');
  readonly page = signal(1);
  readonly pageSize = signal(5);
  readonly toast = signal('');

  readonly filtered = computed(() => this.store.history().filter((entry) => this.filter() === 'all' || entry.kind === this.filter()));
  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  constructor() {
    this.store.load();
  }

  setFilter(filter: Filter): void {
    this.filter.set(filter);
    this.page.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  setCount(event: Event): void {
    this.count.set(Number((event.target as HTMLInputElement).value));
  }

  purchase(): void {
    const count = this.count();
    this.store.buyCredits(count);
    this.toast.set(`${count} ${count === 1 ? 'credit was' : 'credits were'} added to your balance.`);
    this.filter.set('all');
    this.page.set(1);
  }
}
