import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { SidebarService } from '../../services/sidebar.service';
import { IconComponent, IconName } from '../../../features/admission-office/components/icon.component';
import { RevealDirective } from '../../../features/admission-office/motion/motion.directives';
import { NotificationDropdownComponent } from '../../components/header/notification-dropdown/notification-dropdown.component';
import { UserDropdownComponent } from '../../components/header/user-dropdown/user-dropdown.component';
import { ThemeToggleButtonComponent } from '../../components/common/theme-toggle/theme-toggle-button.component';

interface NavItem {
  name: string;
  icon: IconName;
  path: string;
  /** Matches only this address, not the pages beneath it. */
  exact?: boolean;
  subItems?: { name: string; path: string }[];
}

interface NavGroup {
  /** An untitled group is a loose link; titled groups can be folded away. */
  title: string;
  items: NavItem[];
}

/** Label (and submenu links) floating beside the narrow sidebar. */
interface Tip {
  label: string;
  top: number;
  item?: NavItem;
}

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    IconComponent,
    RevealDirective,
    ThemeToggleButtonComponent,
    NotificationDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {
  private readonly router = inject(Router);
  readonly sidebarService = inject(SidebarService);

  private readonly isExpanded = toSignal(this.sidebarService.isExpanded$, { initialValue: false });
  readonly isMobileOpen = toSignal(this.sidebarService.isMobileOpen$, { initialValue: false });

  /** Labels are visible (not the narrow icon rail). */
  readonly open = computed(() => this.isExpanded() || this.isMobileOpen());

  private readonly tip = signal<Tip | null>(null);
  readonly visibleTip = computed(() => (this.open() ? null : this.tip()));

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: this.router.url.split(/[?#]/)[0] },
  );

  /** Submenu the user opened or closed by hand; otherwise it follows the current page. */
  private readonly toggled = signal<Record<string, boolean>>({});

  private readonly instituteGroups: NavGroup[] = [
    {
      title: 'Admission Office',
      items: [
        { name: 'Dashboard', icon: 'dashboard', path: '/dashboard', exact: true },
        { name: 'Process Applications', icon: 'process', path: '/admission-office/applications' },
        {
          name: 'Download Applications',
          icon: 'download',
          path: '/admission-office/download',
          subItems: [
            { name: 'Search Applications', path: '/admission-office/download' },
            { name: 'Download Requests', path: '/admission-office/download/requests' },
          ],
        },
        { name: 'Course Intakes', icon: 'calendar', path: '/admission-office/intakes' },
        { name: 'My Enquiries', icon: 'message', path: '/admission-office/enquiries' },
        { name: 'API Access', icon: 'key', path: '/admission-office/api-access' },
      ],
    },
  ];

  private readonly studentGroups: NavGroup[] = [
    { title: '', items: [{ name: 'Dashboard', icon: 'dashboard', path: '/customer', exact: true }] },
    {
      title: 'Applications',
      items: [
        { name: 'Applications', icon: 'applications', path: '/customer/applications' },
        { name: 'Saved courses', icon: 'heart', path: '/customer/wishlist' },
        { name: 'Enquiries', icon: 'message', path: '/customer/enquiries' },
        { name: 'Application credits', icon: 'wallet', path: '/customer/credits' },
      ],
    },
    {
      title: 'Profile',
      items: [
        { name: 'Passport', icon: 'idcard', path: '/customer/profile/passport' },
        { name: 'Personal details', icon: 'userCheck', path: '/customer/profile/personal' },
        { name: 'Academic background', icon: 'graduation', path: '/customer/profile/academic' },
        { name: 'Family / guardian', icon: 'customers', path: '/customer/profile/family' },
        { name: 'Language proficiency', icon: 'language', path: '/customer/profile/language' },
        { name: 'Health declaration', icon: 'shield', path: '/customer/profile/health' },
        { name: 'Emergency contact', icon: 'phone', path: '/customer/profile/emergency' },
        { name: 'Financial proof', icon: 'cash', path: '/customer/profile/financial' },
      ],
    },
    {
      title: 'Settings',
      items: [
        { name: 'Login & security', icon: 'lock', path: '/customer/security' },
        { name: 'Contact & address', icon: 'pin', path: '/customer/address' },
        { name: 'Email preferences', icon: 'mail', path: '/customer/newsletter' },
      ],
    },
  ];

  readonly student = computed(() => this.url().startsWith('/customer'));
  readonly groups = computed(() => (this.student() ? this.studentGroups : this.instituteGroups));

  private readonly folded = signal<Record<string, boolean>>({});

  isFolded(group: NavGroup): boolean {
    return !!group.title && !!this.folded()[group.title];
  }

  toggleGroup(group: NavGroup): void {
    this.folded.update((state) => ({ ...state, [group.title]: !state[group.title] }));
  }

  readonly homeLink = computed(() => (this.student() ? '/customer' : '/dashboard'));

  isActive(item: NavItem): boolean {
    const url = this.url();
    return url === item.path || (!item.exact && url.startsWith(`${item.path}/`));
  }

  isCurrent(path: string): boolean {
    return this.url() === path;
  }

  isSubmenuOpen(item: NavItem): boolean {
    return this.toggled()[item.path] ?? this.isActive(item);
  }

  toggleSubmenu(item: NavItem, event: Event): void {
    if (!this.open()) {
      this.showTip(event, item.name, item);
      return;
    }
    this.toggled.update((state) => ({ ...state, [item.path]: !this.isSubmenuOpen(item) }));
  }

  showTip(event: Event, label: string, item?: NavItem): void {
    if (this.open()) return;
    const { top } = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.tip.set({ label, top, item: item?.subItems ? item : undefined });
  }

  hideTip(): void {
    this.tip.set(null);
  }

  onFocusOut(event: FocusEvent): void {
    const aside = event.currentTarget as HTMLElement;
    if (!aside.contains(event.relatedTarget as Node | null)) {
      this.hideTip();
    }
  }

  followLink(): void {
    this.hideTip();
    this.sidebarService.setMobileOpen(false);
  }
}
