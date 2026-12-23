import { Component, Input } from '@angular/core';

/**
 * Section intro used under the page banner: icon tile, heading, text and an optional action.
 * Project the icon with `icon` and the button/link with `action`.
 */
@Component({
  selector: 'app-page-intro',
  host: { class: 'block' },
  template: `
    <div class="flex flex-col gap-5 border-b border-gray-200 pb-8 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
      <div class="flex items-start gap-4">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-theme-float dark:bg-white/10 dark:text-brand-300">
          <ng-content select="[icon]" />
        </span>
        <div>
          <h2 class="font-outfit text-2xl font-semibold tracking-[-0.03em] text-gray-900 dark:text-white">{{ heading }}</h2>
          <p class="mt-2 max-w-3xl text-base leading-7 text-gray-600 dark:text-gray-300">{{ body }}</p>
        </div>
      </div>
      <div class="shrink-0 empty:hidden"><ng-content select="[action]" /></div>
    </div>
  `,
})
export class PageIntroComponent {
  @Input({ required: true }) heading = '';
  @Input() body = '';
}
