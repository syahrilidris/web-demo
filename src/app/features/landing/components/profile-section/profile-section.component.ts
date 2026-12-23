import { Component, Input } from '@angular/core';
import { ButtonComponent } from '@shared/components/ui/button/button.component';
import { LandingContent } from '../../models/landing-content.model';

@Component({
  selector: 'app-profile-section',
  imports: [ButtonComponent],
  templateUrl: './profile-section.component.html',
})
export class ProfileSectionComponent {
  @Input({ required: true }) profile!: LandingContent['profile'];

  padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
