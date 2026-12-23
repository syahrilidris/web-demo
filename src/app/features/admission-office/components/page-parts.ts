import { Component, EventEmitter, Input, Output } from '@angular/core';
import { APPLICATION_STATUSES, StatusTone } from '../models/admission.model';
import { LoadState } from '../services/admission.store';
import { RevealDirective } from '../motion/motion.directives';
import { IconComponent } from './icon.component';

/** Title and description at the top of every Admission Office page; actions are projected. */
@Component({
  selector: 'ao-page-header',
  imports: [RevealDirective],
  host: { class: 'block' },
  template: `
    <div aoReveal class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0">
        <h1 class="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">{{ heading }}</h1>
        @if (subtitle) {
          <p class="mt-1 max-w-3xl text-sm text-gray-500 dark:text-gray-400">{{ subtitle }}</p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-3 empty:hidden"><ng-content /></div>
    </div>
  `,
})
export class PageHeaderComponent {
  @Input({ required: true }) heading = '';
  @Input() subtitle = '';
}

/** The one search box used across the Admission Office. */
@Component({
  selector: 'ao-search',
  imports: [IconComponent],
  host: { class: 'relative block' },
  template: `
    <ao-icon name="search" class="pointer-events-none absolute left-3.5 top-1/2 !size-4.5 -translate-y-1/2 text-gray-400" />
    <input
      type="search"
      class="ao-input w-full pl-10"
      [placeholder]="placeholder"
      [attr.aria-label]="placeholder"
      [value]="value"
      (input)="onInput($event)"
    />
  `,
})
export class SearchFieldComponent {
  @Input() value = '';
  @Input() placeholder = 'Search';
  @Output() valueChange = new EventEmitter<string>();

  onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }
}

const TONES: Record<StatusTone, string> = {
  neutral: 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300',
  progress: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200',
  success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400',
  warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
  danger: 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400',
};

/** Coloured pill with a dot; pass an application `status` code, or a `label` and `tone`. */
@Component({
  selector: 'ao-status',
  host: { class: 'inline-flex max-w-full' },
  template: `
    <span class="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium" [class]="classes" [title]="text">
      <span class="size-1.5 shrink-0 rounded-full bg-current"></span>
      <span class="truncate">{{ text }}</span>
    </span>
  `,
})
export class StatusChipComponent {
  @Input() status = '';
  @Input() label = '';
  @Input() tone: StatusTone = 'neutral';

  get text(): string {
    return this.label || APPLICATION_STATUSES[this.status]?.label || this.status || '-';
  }

  get classes(): string {
    return TONES[APPLICATION_STATUSES[this.status]?.tone ?? this.tone];
  }
}

/** Loading and error states; the page content shows once the mock data is ready. */
@Component({
  selector: 'ao-state',
  host: { class: 'block' },
  template: `
    @if (state === 'error') {
      <div class="ao-card flex flex-col items-center gap-3 p-10 text-center" role="alert">
        <p class="text-sm text-gray-600 dark:text-gray-300">The data could not be loaded.</p>
        <button type="button" class="ao-btn-primary" (click)="retry.emit()">Try again</button>
      </div>
    } @else if (state !== 'ready') {
      <div class="space-y-3" role="status" aria-label="Loading">
        @for (row of rows; track row) {
          <div class="h-20 animate-pulse rounded-2xl bg-gray-200/70 dark:bg-white/5"></div>
        }
      </div>
    }
    <div [hidden]="state !== 'ready'"><ng-content /></div>
  `,
})
export class DataStateComponent {
  @Input({ required: true }) state: LoadState = 'idle';
  @Output() retry = new EventEmitter<void>();

  readonly rows = [1, 2, 3];
}

/** "Records per page", range and previous/next under every table. */
@Component({
  selector: 'ao-table-footer',
  imports: [IconComponent],
  host: { class: 'block' },
  template: `
    <div class="flex flex-wrap items-center justify-end gap-x-6 gap-y-3 border-t border-gray-100 px-5 py-3 text-sm text-gray-500 dark:border-white/10 dark:text-gray-400">
      <label class="flex items-center gap-2">
        Records per page
        <select class="ao-input h-9 py-0 pl-2.5 pr-7" (change)="onSize($event)">
          @for (size of sizes; track size) {
            <option [value]="size" [selected]="size === pageSize">{{ size }}</option>
          }
        </select>
      </label>
      <span>{{ from }}–{{ to }} of {{ total }}</span>
      <span class="flex gap-1">
        <button type="button" class="ao-btn-icon" aria-label="Previous page" [disabled]="page <= 1" (click)="pageChange.emit(page - 1)">
          <ao-icon name="chevronLeft" class="!size-4" />
        </button>
        <button type="button" class="ao-btn-icon" aria-label="Next page" [disabled]="to >= total" (click)="pageChange.emit(page + 1)">
          <ao-icon name="chevronRight" class="!size-4" />
        </button>
      </span>
    </div>
  `,
})
export class TableFooterComponent {
  @Input({ required: true }) total = 0;
  @Input({ required: true }) page = 1;
  @Input({ required: true }) pageSize = 10;
  @Input() sizes = [5, 10, 20];
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  get from(): number {
    return this.total === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }

  get to(): number {
    return Math.min(this.total, this.page * this.pageSize);
  }

  onSize(event: Event): void {
    this.pageSizeChange.emit(Number((event.target as HTMLSelectElement).value));
  }
}
