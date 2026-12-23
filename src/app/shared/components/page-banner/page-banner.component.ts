import { Component, Input } from '@angular/core';

/** Shared themed banner for landing inner pages (About, Institutions). */
@Component({
  selector: 'app-page-banner',
  templateUrl: './page-banner.component.html',
  host: { class: 'block' },
})
export class PageBannerComponent {
  @Input({ required: true }) title = '';
}
