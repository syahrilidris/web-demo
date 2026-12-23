import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../../admission-office/components/icon.component';
import { PageHeaderComponent } from '../../../admission-office/components/page-parts';
import { RevealDirective } from '../../../admission-office/motion/motion.directives';

/** Empty state only: adding intakes to the queue is not built yet. */
@Component({
  selector: 'app-application-queue',
  imports: [RouterLink, RevealDirective, IconComponent, PageHeaderComponent],
  template: `
    <div class="space-y-5">
      <ao-page-header heading="My Queue" subtitle="Programmes waiting to be submitted as applications." />

      <div aoReveal class="ao-card flex flex-col items-center gap-3 p-12 text-center">
        <span class="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"><ao-icon name="cart" class="!size-7" /></span>
        <h2 class="text-base font-semibold text-gray-900 dark:text-white">Your queue is empty</h2>
        <p class="max-w-sm text-sm text-gray-500">Choose a programme and intake to apply to.</p>
        <a routerLink="/courses/listing" class="ao-btn-primary mt-1">Browse courses</a>
      </div>
    </div>
  `,
})
export class ApplicationQueueComponent {}
