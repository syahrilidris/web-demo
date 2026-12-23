import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { LandingContentService } from '@features/landing/services/landing-content.service';
import { ToastComponent } from '@shared/components/toast/toast.component';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, ToastComponent],
  templateUrl: './site-footer.component.html',
})
export class SiteFooterComponent {
  private readonly landing = inject(LandingContentService);

  protected readonly footer = toSignal(
    this.landing.state().pipe(map((state) => state.content?.footer ?? null)),
    { initialValue: null },
  );

  protected readonly brand = toSignal(
    this.landing.state().pipe(map((state) => state.content?.brand.name ?? 'Demo')),
    { initialValue: 'Demo' },
  );

  protected readonly notice = signal('');

  /** For entries whose page or address has not been provided yet. */
  protected notAdded(label: string): void {
    this.notice.set(`The ${label} link has not been added yet.`);
  }

  protected toTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
