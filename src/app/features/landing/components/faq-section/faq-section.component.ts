import { Component, Input } from '@angular/core';
import { LandingContent } from '../../models/landing-content.model';

@Component({
  selector: 'app-faq-section',
  templateUrl: './faq-section.component.html',
})
export class FaqSectionComponent {
  @Input({ required: true }) faq!: LandingContent['faq'];

  protected openIndex: number | null = null;

  protected toggle(index: number): void {
    this.openIndex = this.openIndex === index ? null : index;
  }

  padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
