import { Component, DestroyRef, ElementRef, afterRenderEffect, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { ClosingStripComponent } from '@shared/components/closing-strip/closing-strip.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { PageIntroComponent } from '@shared/components/page-intro/page-intro.component';
import { WhyMalaysiaContentService } from '../../services/why-malaysia-content.service';
import { runWhyMalaysiaMotion } from '../../motion/why-malaysia-motion';

@Component({
  selector: 'app-why-malaysia',
  imports: [
    RouterLink,
    BreadcrumbsComponent,
    ClosingStripComponent,
    PageBannerComponent,
    PageIntroComponent,
  ],
  templateUrl: './why-malaysia.component.html',
})
export class WhyMalaysiaComponent {
  protected readonly state = toSignal(inject(WhyMalaysiaContentService).reasons(), {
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
        this.stopMotion = runWhyMalaysiaMotion(root);
      }
    });
    inject(DestroyRef).onDestroy(() => this.stopMotion?.());
  }

  /** The photos are remote; show the local illustration if one cannot load. */
  protected useFallback(event: Event, id: string): void {
    const img = event.target as HTMLImageElement;
    const local = `images/why-malaysia/${id}.jpg`;
    if (!img.src.endsWith(local)) {
      img.src = local;
    }
  }

  /** Scrolls to a section; a plain "#id" link would resolve against the base href. */
  protected jumpTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
