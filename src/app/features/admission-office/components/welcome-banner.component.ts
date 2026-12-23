import { Component, Input } from '@angular/core';
import { RevealDirective } from '../motion/motion.directives';
import { IconComponent } from './icon.component';

/**
 * Maroon welcome banner shared by the Admission Office and student dashboards.
 * Project the sub-line as content and the buttons with the `actions` attribute.
 */
@Component({
  selector: 'ao-welcome-banner',
  imports: [RevealDirective, IconComponent],
  host: { class: 'block' },
  template: `
    <section aoReveal class="relative isolate overflow-hidden rounded-3xl border border-brand-400/40 bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-6 py-12 text-white sm:px-[40px]">
      <span data-orb class="pointer-events-none absolute -bottom-32 -left-20 -z-10 size-72 rounded-full bg-brand-400/25 blur-3xl"></span>
      <span class="pointer-events-none absolute -bottom-40 -left-24 -z-10 size-80 rounded-full border border-white/10"></span>

      <!-- Illustration (fixed-size, anchored to the right edge) -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        <div class="absolute right-[437px] top-6 grid grid-cols-6 gap-[11px]">
          @for (dot of dotGrid; track dot) { <span class="size-1 rounded-full bg-white/30"></span> }
        </div>
        <span class="absolute -top-16 right-[-60px] size-[400px] rounded-full border border-white/10"></span>
        <span class="absolute -top-6 right-[-20px] size-[320px] rounded-full border border-white/10"></span>
        <span class="absolute right-[34px] top-[22px] size-[200px] rounded-full border-2 border-transparent border-r-accent-500/80 border-t-accent-500/30"></span>
        <span class="absolute right-[42px] top-[31px] size-[185px] rounded-full bg-gradient-to-br from-[#b4587c] via-[#8e3a5d] to-[#5a1d38] opacity-90 shadow-theme-lg"></span>
        <span class="absolute right-[168px] top-[50px] size-3 rounded-full bg-accent-500"></span>
        <span class="absolute right-[40px] top-[39px] flex size-[54px] items-center justify-center rounded-full bg-accent-500 text-brand-950 shadow-theme-lg"><ao-icon name="graduation" class="!size-7" /></span>
        <span class="absolute bottom-[14px] left-[46.5%] size-[26px] rounded-full border border-accent-500"></span>

        <div class="absolute right-[200px] top-[71px] h-[92px] w-[199px] rounded-2xl border border-white/20 bg-white/10 p-4 shadow-theme-lg backdrop-blur-md">
          <div class="flex items-center gap-3">
            <span class="size-8 shrink-0 rounded-full bg-gradient-to-br from-accent-400 to-brand-400"></span>
            <div class="flex-1 space-y-1.5"><span class="block h-1.5 w-full rounded-full bg-white/80"></span><span class="block h-1.5 w-3/5 rounded-full bg-white/30"></span></div>
          </div>
          <div class="mt-3 flex items-center justify-between">
            <span class="inline-flex items-center gap-1.5 rounded-md bg-black/25 px-2 py-1 text-xs font-semibold text-emerald-200"><ao-icon name="check" class="!size-3.5" />Offer accepted</span>
            <span class="h-1 w-6 rounded-full bg-white/30"></span>
          </div>
        </div>

        <div class="absolute right-[45px] top-[148px] h-[70px] w-[159px] rounded-2xl border border-white/20 bg-white/10 px-3.5 py-3 shadow-theme-lg backdrop-blur-md">
          <p class="truncate text-xs font-medium text-white/80">{{ statLabel }}</p>
          <div class="mt-1 flex items-end justify-between">
            <span class="text-[26px] font-semibold leading-none">{{ statValue }}</span>
            <span class="flex items-end gap-1">
              <span class="h-2 w-1.5 rounded-sm bg-white/40"></span><span class="h-3 w-1.5 rounded-sm bg-white/40"></span><span class="h-2.5 w-1.5 rounded-sm bg-white/40"></span><span class="h-4 w-1.5 rounded-sm bg-white/40"></span><span class="h-6 w-1.5 rounded-sm bg-accent-500"></span>
            </span>
          </div>
        </div>
      </div>

      <div class="max-w-xl">
        @if (badge) {
          <p class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
            <span class="size-2 rounded-full bg-accent-500"></span>{{ badge }}
          </p>
        }
        <h1 class="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{{ heading }}</h1>
        <p class="mt-3 text-sm text-white/80"><ng-content /></p>
        <div class="mt-6 flex flex-wrap gap-3 empty:hidden"><ng-content select="[actions]" /></div>
      </div>
    </section>
  `,
})
export class WelcomeBannerComponent {
  @Input() badge = '';
  @Input({ required: true }) heading = '';
  /** Label and value shown on the small glass card in the illustration. */
  @Input() statLabel = '';
  @Input() statValue: string | number = '';

  protected readonly dotGrid = Array.from({ length: 18 }, (_, i) => i);
}
