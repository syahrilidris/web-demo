import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooterComponent } from '@shared/components/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@shared/components/site-header/site-header.component';

@Component({
  selector: 'app-landing-layout',
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
  host: {
    class: 'landing flex min-h-screen flex-col bg-gray-50 text-gray-800 dark:bg-[#070b14] dark:text-white/90',
  },
  templateUrl: './landing-layout.component.html',
})
export class LandingLayoutComponent {}
