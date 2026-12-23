import { Component, Input } from '@angular/core';
import { ButtonComponent } from '@shared/components/ui/button/button.component';

/** Maroon call-to-action panel at the end of a public page. */
@Component({
  selector: 'app-closing-strip',
  imports: [ButtonComponent],
  host: { class: 'block' },
  template: `
    <aside class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-800 to-brand-900 px-6 py-8 text-white sm:px-8">
      <span class="pointer-events-none absolute -top-16 -right-10 h-52 w-52 rounded-full border-[44px] border-white/[0.04]" aria-hidden="true"></span>
      <span class="pointer-events-none absolute right-[240px] -bottom-14 h-28 w-28 rounded-full bg-accent-500/[0.07]" aria-hidden="true"></span>
      <span class="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-accent-500" aria-hidden="true"></span>
      <div class="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 class="font-outfit text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{{ heading }}</h2>
          <p class="mt-2 max-w-2xl text-base leading-7 text-white/85">{{ body }}</p>
        </div>
        <app-button class="shrink-0" variant="light" [href]="href" [label]="label" />
      </div>
    </aside>
  `,
})
export class ClosingStripComponent {
  @Input({ required: true }) heading = '';
  @Input() body = '';
  @Input({ required: true }) label = '';
  @Input({ required: true }) href = '';
}
