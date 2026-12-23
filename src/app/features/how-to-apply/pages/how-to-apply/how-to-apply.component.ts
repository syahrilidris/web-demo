import { Component, DestroyRef, ElementRef, afterRenderEffect, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { ClosingStripComponent } from '@shared/components/closing-strip/closing-strip.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { PageIntroComponent } from '@shared/components/page-intro/page-intro.component';
import { HowToApplyContentService } from '../../services/how-to-apply-content.service';
import { runHowToApplyMotion } from '../../motion/how-to-apply-motion';

@Component({
  selector: 'app-how-to-apply',
  imports: [
    RouterLink,
    BreadcrumbsComponent,
    ClosingStripComponent,
    PageBannerComponent,
    PageIntroComponent,
  ],
  templateUrl: './how-to-apply.component.html',
  styles: `
    .step-marker {
      transition: background-color 0.35s ease, color 0.35s ease, transform 0.35s ease;
    }
    /* Added by the motion script only, so markers stay filled without it. */
    .step-marker.is-pending {
      background-color: var(--color-brand-100);
      color: var(--color-brand-600);
      transform: scale(0.88);
    }
  `,
})
export class HowToApplyComponent {
  protected readonly state = toSignal(inject(HowToApplyContentService).state(), {
    initialValue: { content: null, error: false, loading: true },
  });

  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private stopMotion?: () => void;

  constructor() {
    window.scrollTo({ top: 0 });
    // The page block exists only once the content has loaded.
    afterRenderEffect(() => {
      const root = this.page()?.nativeElement;
      if (root && !this.stopMotion) {
        this.stopMotion = runHowToApplyMotion(root);
      }
    });
    inject(DestroyRef).onDestroy(() => this.stopMotion?.());
  }

  /** The photos are remote; show the local illustration if one cannot load. */
  protected useFallback(event: Event, index: number): void {
    const img = event.target as HTMLImageElement;
    const local = `images/how-to-apply/step-${index + 1}.png`;
    if (!img.src.endsWith(local)) {
      img.src = local;
    }
  }

  protected padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
