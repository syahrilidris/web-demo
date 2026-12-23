import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { ClosingStripComponent } from '@shared/components/closing-strip/closing-strip.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { FaqContentService } from '../../services/faq-content.service';

@Component({
  selector: 'app-faq',
  imports: [BreadcrumbsComponent, ClosingStripComponent, PageBannerComponent],
  templateUrl: './faq.component.html',
})
export class FaqComponent {
  protected readonly state = toSignal(inject(FaqContentService).state(), {
    initialValue: { content: null, error: false, loading: true },
  });

  protected readonly query = signal('');
  private readonly open = signal<ReadonlySet<number>>(new Set());

  /** Questions matching the search, keeping their original numbers. */
  protected readonly results = computed(() => {
    const text = this.query().trim().toLowerCase();
    return (this.state().content?.items ?? [])
      .map((item, index) => ({ ...item, index }))
      .filter((item) => !text || `${item.question} ${item.answer}`.toLowerCase().includes(text));
  });

  protected readonly allOpen = computed(
    () => this.results().length > 0 && this.results().every((item) => this.open().has(item.index)),
  );

  constructor() {
    window.scrollTo({ top: 0 });
  }

  protected isOpen(index: number): boolean {
    return this.open().has(index);
  }

  protected toggle(index: number): void {
    const next = new Set(this.open());
    if (!next.delete(index)) {
      next.add(index);
    }
    this.open.set(next);
  }

  protected toggleAll(): void {
    this.open.set(this.allOpen() ? new Set() : new Set(this.results().map((item) => item.index)));
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
