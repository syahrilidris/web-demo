import { CATALOG_PATHS } from '@shared/tokens/catalog-paths';
import { Component, Input, inject } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  /** Omit on the current page. */
  link?: string;
  queryParams?: Params;
}

/** Public-site breadcrumb. "Home" is added automatically. */
@Component({
  selector: 'app-breadcrumbs',
  imports: [RouterLink],
  host: { class: 'block' },
  template: `
    <nav class="flex flex-wrap items-center gap-2 text-sm" aria-label="Breadcrumb">
      <a [routerLink]="paths.home" class="flex items-center gap-1.5 font-medium text-brand-500 hover:text-brand-600 dark:text-brand-300">
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" stroke-linejoin="round" />
        </svg>
        Home
      </a>
      @for (crumb of items; track $index) {
        <span class="text-gray-400" aria-hidden="true">›</span>
        @if (crumb.link) {
          <a [routerLink]="crumb.link" [queryParams]="crumb.queryParams" class="font-medium text-brand-500 hover:text-brand-600 dark:text-brand-300">{{ crumb.label }}</a>
        } @else {
          <span class="text-gray-700 dark:text-gray-300" aria-current="page">{{ crumb.label }}</span>
        }
      }
    </nav>
  `,
})
export class BreadcrumbsComponent {
  @Input() items: Crumb[] = [];
  protected readonly paths = inject(CATALOG_PATHS);
}
