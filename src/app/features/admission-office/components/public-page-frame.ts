import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Lets a public-site page run edge to edge inside the dashboard, cancelling the layout padding. */
@Component({
  selector: 'ao-public-page-frame',
  imports: [RouterOutlet],
  host: { class: '-m-4 block md:-m-6' },
  template: '<router-outlet />',
})
export class PublicPageFrameComponent {}
