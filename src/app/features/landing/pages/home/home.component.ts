import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LandingContentService } from '../../services/landing-content.service';
import { HeroSectionComponent } from '../../components/hero-section/hero-section.component';
import { ProfileSectionComponent } from '../../components/profile-section/profile-section.component';
import { BenefitsSectionComponent } from '../../components/benefits-section/benefits-section.component';
import { CampusSectionComponent } from '../../components/campus-section/campus-section.component';
import { ApplyStepsSectionComponent } from '../../components/apply-steps-section/apply-steps-section.component';
import { AudiencesSectionComponent } from '../../components/audiences-section/audiences-section.component';
import { OfferSectionComponent } from '../../components/offer-section/offer-section.component';
import { FaqSectionComponent } from '../../components/faq-section/faq-section.component';
import { ClosingSectionComponent } from '../../components/closing-section/closing-section.component';
import { revealLandingSections } from '../../motion/landing-motion';

@Component({
  selector: 'app-home',
  imports: [
    HeroSectionComponent,
    ProfileSectionComponent,
    BenefitsSectionComponent,
    CampusSectionComponent,
    ApplyStepsSectionComponent,
    AudiencesSectionComponent,
    OfferSectionComponent,
    FaqSectionComponent,
    ClosingSectionComponent,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly landing = inject(LandingContentService);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  protected readonly state = toSignal(this.landing.state(), {
    initialValue: { content: null, error: false, loading: true },
  });

  constructor() {
    afterNextRender(() => {
      let armed = false;
      effect(
        () => {
          if (!this.state().content || armed) {
            return;
          }
          armed = true;
          queueMicrotask(() => {
            const revert = revealLandingSections(this.host.nativeElement);
            this.destroyRef.onDestroy(revert);
          });
        },
        { injector: this.injector },
      );
    });
  }
}
