import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { LandingContentService } from '@features/landing/services/landing-content.service';
import { LandingLink } from '@features/landing/models/landing-content.model';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarService } from '../../services/sidebar.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent {
  readonly isMobileOpen$;

  private readonly landing = inject(LandingContentService);

  /** Students get the homepage menu. */
  protected readonly studentLinks = toSignal(
    this.landing.state().pipe(
      map((state): LandingLink[] => (state.content?.navigation ?? []).filter((item) => item.href.startsWith('/'))),
    ),
    { initialValue: [] as LandingLink[] },
  );

  readonly links = [
    { label: 'Admission Office', path: '/dashboard' },
    { label: 'My Courses', path: '/admission-office/my-courses' },
    { label: 'My Institute', path: '/admission-office/my-institute' },
  ];

  constructor(
    public sidebarService: SidebarService,
    private router: Router,
    private authService: AuthService,
  ) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  get customer(): boolean {
    return this.authService.homePath() === '/customer';
  }

  /** Admission Office covers the dashboard and every page behind its sidebar links. */
  isActive(path: string): boolean {
    const url = this.router.url.split(/[?#]/)[0];
    const within = (base: string) => url === base || url.startsWith(`${base}/`);
    if (path !== '/dashboard') return within(path);
    return within(path) || (url.startsWith('/admission-office') && !this.links.slice(1).some((link) => within(link.path)));
  }

  protected isStudentActive(item: LandingLink): boolean {
    const url = this.router.url.split(/[?#]/)[0];
    const hit = (href: string) => (href === '/courses/listing' ? url.startsWith('/courses/') : url === href || url.startsWith(`${href}/`));
    return hit(item.href) || !!item.children?.some((child) => hit(child.href));
  }

  handleToggle() {
    if (window.innerWidth >= 1280) {
      this.sidebarService.toggleExpanded();
    } else {
      this.sidebarService.toggleMobileOpen();
    }
  }
}
