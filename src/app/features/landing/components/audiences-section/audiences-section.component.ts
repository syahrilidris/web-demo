import { Component, Input } from '@angular/core';
import { LandingContent } from '../../models/landing-content.model';
import { ButtonComponent } from '@shared/components/ui/button/button.component';

@Component({
  selector: 'app-audiences-section',
  imports: [ButtonComponent],
  templateUrl: './audiences-section.component.html',
})
export class AudiencesSectionComponent {
  @Input({ required: true }) audiences!: LandingContent['audiences'];
}
