import { Component, Input } from '@angular/core';
import { LandingContent } from '../../models/landing-content.model';
import { ButtonComponent } from '@shared/components/ui/button/button.component';

@Component({
  selector: 'app-offer-section',
  imports: [ButtonComponent],
  templateUrl: './offer-section.component.html',
})
export class OfferSectionComponent {
  @Input({ required: true }) offer!: LandingContent['offer'];
}
