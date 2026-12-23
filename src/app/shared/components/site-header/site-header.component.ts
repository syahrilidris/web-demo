import { Component, HostListener, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { ThemeToggleButtonComponent } from '@shared/components/common/theme-toggle/theme-toggle-button.component';
import { ButtonComponent } from '@shared/components/ui/button/button.component';
import { NotificationDropdownComponent } from '@shared/components/header/notification-dropdown/notification-dropdown.component';
import { UserDropdownComponent } from '@shared/components/header/user-dropdown/user-dropdown.component';
import { AuthService } from '@shared/services/auth.service';
import { LandingContentService } from '@features/landing/services/landing-content.service';
import { LandingLink } from '@features/landing/models/landing-content.model';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, ThemeToggleButtonComponent, ButtonComponent, NotificationDropdownComponent, UserDropdownComponent],
  templateUrl: './site-header.component.html',
})
export class SiteHeaderComponent {
  private readonly landing = inject(LandingContentService);

  protected readonly content = toSignal(
    this.landing.state().pipe(map((state) => state.content)),
    { initialValue: null },
  );

  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly signedIn = toSignal(this.auth.getIsAuthenticated(), { initialValue: this.auth.isAuthenticated() });

  protected menuOpen = false;

  /** "Courses" stays highlighted on the filtered list and on course detail pages. */
  protected isActive(href: string): boolean {
    const path = this.currentPath();
    return href === '/courses/listing' ? path.startsWith('/courses/') : path === href;
  }

  /** A dropdown parent is highlighted on any of its pages. */
  protected isSectionActive(item: LandingLink): boolean {
    return this.isActive(item.href) || !!item.children?.some((child) => this.isActive(child.href));
  }

  private currentPath(): string {
    return this.router.url.split(/[?#]/)[0];
  }

  protected toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  protected closeMenu(): void {
    this.menuOpen = false;
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeMenu();
  }
}
