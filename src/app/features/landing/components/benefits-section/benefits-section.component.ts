import { Component, Input } from '@angular/core';
import { LandingContent } from '../../models/landing-content.model';

@Component({
  selector: 'app-benefits-section',
  templateUrl: './benefits-section.component.html',
})
export class BenefitsSectionComponent {
  @Input({ required: true }) benefits!: LandingContent['benefits'];

  padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
