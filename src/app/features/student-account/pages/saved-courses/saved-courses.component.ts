import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CourseCatalogService } from '@features/courses/services/course-catalog.service';
import { WishlistService } from '@features/courses/services/wishlist.service';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { PageHeaderComponent } from '../../../admission-office/components/page-parts';
import { RevealDirective } from '../../../admission-office/motion/motion.directives';

@Component({
  selector: 'app-saved-courses',
  imports: [RouterLink, RevealDirective, IconComponent, PageHeaderComponent],
  template: `
    <div class="space-y-5">
      <ao-page-header heading="Saved courses" subtitle="Open a course to choose an intake and add it to your application queue.">
        <a routerLink="/courses/listing" class="ao-btn-outline">Browse courses</a>
      </ao-page-header>

      @if (catalog().loading) {
        <div class="space-y-3" role="status" aria-label="Loading">
          @for (row of [1, 2, 3]; track row) {
            <div class="h-24 animate-pulse rounded-2xl bg-gray-200/70 dark:bg-white/5"></div>
          }
        </div>
      } @else if (catalog().error) {
        <div class="ao-card p-10 text-center text-sm text-gray-600 dark:text-gray-300" role="alert">The saved courses could not be loaded.</div>
      } @else if (saved().length === 0) {
        <div aoReveal class="ao-card flex flex-col items-center gap-3 p-12 text-center">
          <span class="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"><ao-icon name="heart" class="!size-7" /></span>
          <h2 class="text-base font-semibold text-gray-900 dark:text-white">No saved courses yet</h2>
          <p class="max-w-sm text-sm text-gray-500">Tap the heart on a course to keep it here while you compare programmes.</p>
          <a routerLink="/courses/listing" class="ao-btn-primary mt-1">Browse courses</a>
        </div>
      } @else {
        <ul class="space-y-3">
          @for (item of saved(); track item.course.sku; let i = $index) {
            <li [aoReveal]="i" class="ao-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <span class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-2 dark:border-white/10">
                <img [src]="item.institution?.logo || 'images/logo/logo.svg'" alt="" class="max-h-full max-w-full object-contain" />
              </span>
              <div class="min-w-0 flex-1">
                <a [routerLink]="['/courses', item.course.slug]" class="block text-base font-semibold text-gray-900 hover:text-brand-600 dark:text-white">{{ item.course.name }}</a>
                <p class="mt-0.5 text-sm text-gray-500">{{ item.institution?.name || '-' }}</p>
                <p class="mt-0.5 text-xs text-gray-400">{{ item.course.qualification || '-' }}</p>
              </div>
              <div class="flex items-center gap-2">
                <a [routerLink]="['/courses', item.course.slug]" [queryParams]="{ tab: 'intakes' }" class="ao-btn-primary">Add to application queue</a>
                <button type="button" class="ao-btn-icon" [attr.aria-label]="'Remove ' + item.course.name" (click)="remove(item.course.sku)"><ao-icon name="trash" /></button>
              </div>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class SavedCoursesComponent {
  private readonly wishlist = inject(WishlistService);
  protected readonly catalog = toSignal(inject(CourseCatalogService).state(), {
    initialValue: { catalog: null, error: false, loading: true },
  });

  protected readonly saved = computed(() => {
    const catalog = this.catalog().catalog;
    if (!catalog) {
      return [];
    }
    return this.wishlist
      .list()
      .map((sku) => catalog.courses.find((course) => course.sku === sku))
      .filter((course): course is NonNullable<typeof course> => !!course)
      .map((course) => ({ course, institution: catalog.institutions.find((i) => i.id === course.ihe_id) }));
  });

  protected remove(sku: string): void {
    this.wishlist.toggle(sku);
  }
}
