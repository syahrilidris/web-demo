import { Component, Input } from '@angular/core';

export interface DetailField {
  label: string;
  value?: string | null;
  /** Render the value as an external link. */
  href?: boolean;
}

/** White card with an icon heading and a two-column label/value grid. Empty values show as "-". */
@Component({
  selector: 'app-detail-card',
  host: { class: 'block' },
  template: `
    <article class="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-theme-float dark:border-white/10 dark:bg-white/[0.03]">
      <header class="flex items-center gap-3">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/10 to-accent-500/20 text-brand-600 dark:text-brand-300">
          <ng-content select="[icon]" />
        </span>
        <h2 class="font-outfit text-lg font-semibold text-gray-900 dark:text-white">{{ heading }}</h2>
      </header>
      <dl class="mt-5 grid gap-5 sm:grid-cols-2">
        @for (field of fields; track field.label) {
          <div class="min-w-0">
            <dt class="text-xs font-semibold tracking-wide text-gray-400 uppercase">{{ field.label }}</dt>
            <dd class="mt-1 text-sm break-words text-gray-800 dark:text-gray-200">
              @if (field.href && field.value) {
                <a [href]="field.value" target="_blank" rel="noopener" class="font-medium text-brand-500 hover:underline dark:text-brand-300">{{ field.value }}</a>
              } @else {
                {{ field.value || '-' }}
              }
            </dd>
          </div>
        }
      </dl>
      <ng-content />
    </article>
  `,
})
export class DetailCardComponent {
  @Input({ required: true }) heading = '';
  @Input() fields: DetailField[] = [];
}
