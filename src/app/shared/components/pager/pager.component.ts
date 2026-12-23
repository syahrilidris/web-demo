import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Result count, page numbers and page-size select. */
@Component({
  selector: 'app-pager',
  host: { class: 'block' },
  template: `
    <div class="flex flex-col items-center gap-4 border-t border-gray-200 pt-6 text-sm text-gray-600 md:flex-row md:justify-between dark:border-white/10 dark:text-gray-300">
      <p>
        Showing <strong class="text-gray-900 dark:text-white">{{ from }}–{{ to }}</strong> of
        <strong class="text-gray-900 dark:text-white">{{ total }}</strong> {{ noun }}
      </p>

      @if (pageCount > 1) {
        <nav class="flex items-center gap-1.5" aria-label="Pagination">
          <button type="button" [class]="buttonClass(false)" [disabled]="page === 1" (click)="pageChange.emit(page - 1)" aria-label="Previous page">‹</button>
          @for (item of pages; track $index) {
            @if (item === 0) {
              <span class="px-1 text-gray-400">…</span>
            } @else {
              <button type="button" [class]="buttonClass(item === page)" [attr.aria-current]="item === page ? 'page' : null" (click)="pageChange.emit(item)">{{ item }}</button>
            }
          }
          <button type="button" [class]="buttonClass(false)" [disabled]="page === pageCount" (click)="pageChange.emit(page + 1)" aria-label="Next page">›</button>
        </nav>
      }

      <label class="flex items-center gap-2">
        Show
        <select class="h-9 rounded-lg border border-gray-200 bg-white px-2 text-sm dark:border-white/10 dark:bg-gray-900" (change)="onSize($event)">
          @for (size of sizes; track size) {
            <option [value]="size" [selected]="size === pageSize">{{ size }}</option>
          }
        </select>
        per page
      </label>
    </div>
  `,
})
export class PagerComponent {
  @Input({ required: true }) total = 0;
  @Input({ required: true }) page = 1;
  @Input({ required: true }) pageSize = 8;
  @Input() sizes = [8, 16, 24];
  @Input() noun = 'results';

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  get from(): number {
    return this.total === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }

  get to(): number {
    return Math.min(this.total, this.page * this.pageSize);
  }

  /** First, last and the neighbours of the current page; 0 marks a gap. */
  get pages(): number[] {
    const shown = Array.from({ length: this.pageCount }, (_, i) => i + 1).filter(
      (n) => n === 1 || n === this.pageCount || Math.abs(n - this.page) <= 1,
    );
    return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [0, n] : [n]));
  }

  buttonClass(active: boolean): string {
    const base = 'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40';
    return active
      ? `${base} btn-gradient-brand text-white`
      : `${base} border border-gray-200 bg-white text-gray-700 enabled:hover:border-brand-300 dark:border-white/10 dark:bg-white/5 dark:text-gray-200`;
  }

  onSize(event: Event): void {
    this.pageSizeChange.emit(Number((event.target as HTMLSelectElement).value));
  }
}
