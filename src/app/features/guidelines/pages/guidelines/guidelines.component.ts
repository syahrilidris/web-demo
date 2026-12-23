import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';

/**
 * Public developer and tester guide. It describes the code as it is, so keep it
 * in step with README.md. Never put passwords, tokens or keys here.
 */
@Component({
  selector: 'app-guidelines',
  imports: [BreadcrumbsComponent, PageBannerComponent, RouterLink],
  templateUrl: './guidelines.component.html',
})
export class GuidelinesComponent {
  private readonly document = inject(DOCUMENT);

  protected readonly sections = [
    { id: 'introduction', label: 'Introduction' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'roles', label: 'User roles' },
    { id: 'demo', label: 'Demo access' },
    { id: 'authentication', label: 'Authentication' },
    { id: 'data', label: 'Static data' },
    { id: 'roadmap', label: 'API roadmap' },
    { id: 'development', label: 'Development' },
  ];

  protected readonly active = signal('introduction');

  protected readonly objectives = [
    { title: 'Modern frontend', detail: 'Replace the Magento storefront screens with Angular, one area at a time.' },
    { title: 'Better experience', detail: 'Clearer, responsive screens for students and admission officers.' },
    { title: 'Same backend', detail: 'Magento stays the system of record and will provide the APIs.' },
  ];

  protected readonly architecture = [
    { tag: 'In the browser', title: 'Angular frontend', detail: 'Public pages, Student panel and Admission Office.' },
    { tag: 'Server side', title: 'Proxy', detail: 'Dev server or Apache. Adds the consumer credentials to sign-in.' },
    { tag: 'Backend', title: 'Magento (OpenMage)', detail: 'Checks the login. Further APIs are still to be developed.' },
  ];

  protected readonly roles = [
    {
      title: 'Student',
      home: '/customer',
      summary: 'Uses the student portal, and explores institutions and courses on the public pages.',
      features: [
        'Dashboard',
        'Applications list and detail',
        'Saved courses',
        'Enquiries',
        'Application credits (mock top-up)',
        'Profile in 9 sections, from passport to financial proof',
        'Login and security, addresses, email preferences',
        'Application queue (empty state only, not built yet)',
      ],
    },
    {
      title: 'Institute / Admission Office',
      home: '/dashboard',
      summary: 'Manages admission activities and applications.',
      features: [
        'Dashboard',
        'Process applications: update status, raise issues',
        'Search applications and request CSV or ZIP downloads (simulated)',
        'Course intake batches',
        'Enquiries and replies',
        'API access documentation view',
        'My courses and my institute',
      ],
    },
  ];

  protected readonly accounts = [
    { role: 'Student', label: 'Email', value: 'mosiki1151@mustaer.com', lands: '/customer' },
    { role: 'Admission Office', label: 'Username', value: 'ebraiz', lands: '/dashboard' },
  ];

  protected readonly flow = [
    { actor: 'User', title: 'Submit the sign-in form', detail: 'Username and password at /signin. Both roles use the same form.' },
    { actor: 'Angular', title: 'POST /oauth/login', detail: 'AuthService.login() sends JSON { username, password } to <baseUrl>/oauth/login.' },
    { actor: 'Proxy', title: 'Add the consumer credentials', detail: 'Adds the Authorization: Basic header. The browser never holds the consumer secret.' },
    { actor: 'Magento', title: 'Check the login', detail: 'Returns oauth_token, oauth_token_secret, oauth_verifier, user_type and user_id (optionally admin_id).' },
    { actor: 'Angular', title: 'Store the session', detail: 'The values are written to localStorage and the user is marked as signed in.' },
    { actor: 'Angular', title: 'Route by user_type', detail: '"customer" opens the Student panel. Any other value opens the Admission Office.' },
  ];

  protected readonly session = [
    'After a refresh the user counts as signed in when both the token and token secret are stored. They are not checked with the server.',
    'Sign out clears the stored values and opens /signin. No request is sent to Magento.',
    'AuthGuard protects /dashboard, /customer/** and /admission-office/**.',
    '"Keep me signed in" has no effect: the session persists either way.',
  ];

  protected readonly gaps = [
    'The guard checks sign-in only, not role. A signed-in Student can open Admission Office URLs, and the reverse.',
    'The HTTP interceptors are not registered, so no token header is added and a 401 does not sign the user out.',
    'Token lifetime, refresh and server-side revocation are unknown.',
    'The Magento code behind /oauth/login is not in this repository. It is not the standard OAuth 1.0a handshake.',
    'The production build has no proxy set up in this repository.',
  ];

  protected readonly datasets = [
    { files: 'landing, about, why-malaysia, student-stories, how-to-apply, faq, legal/*', use: 'Public pages' },
    { files: 'institutions, fos-tiles, courses', use: 'Institutions and course catalogue' },
    { files: 'student/student', use: 'Student profile, addresses and credits' },
    { files: 'institute/applications, intakes, downloads, enquiries', use: 'Admission Office, plus Student applications and enquiries' },
    { files: 'institute/api-docs', use: 'API access screen' },
  ];

  protected readonly roadmap = [
    { title: 'Develop APIs in Magento', detail: 'Define request and response shapes using existing attribute and status codes.' },
    { title: 'Authentication and user APIs', detail: 'Attach tokens to requests, add role checks, handle expiry, sign-up and password reset.' },
    { title: 'Replace static JSON', detail: 'Swap each file for an API response, keeping the same models.' },
    { title: 'Connect the modules', detail: 'Institutions, courses, intakes, applications, enquiries and downloads.' },
    { title: 'Fully API-driven', detail: 'Retire the remaining JSON files and the old Magento screens.' },
  ];

  protected readonly commands = [
    { command: 'npm ci', use: 'Install dependencies' },
    { command: 'npm start', use: 'Run locally on port 4200' },
    { command: 'npm run build', use: 'Production build' },
    { command: 'npm run build:poc', use: 'Build for the demo site' },
  ];

  protected readonly folders = [
    { path: 'src/app/features/', use: 'One folder per feature: pages, services, models' },
    { path: 'src/app/shared/', use: 'Reusable components, layout, services, guards' },
    { path: 'src/app/pages/', use: 'Sign-in, sign-up, 404 and template demo pages' },
    { path: 'src/environments/', use: 'API settings per build' },
    { path: 'public/content/', use: 'Static JSON data' },
    { path: 'public/images/', use: 'Images and icons' },
  ];

  protected readonly conventions = [
    'Standalone components with separate templates; lazy-load panel routes.',
    'Keep Magento attribute codes (td_*, lp_*, hd_*, sponsor_*) and c_* status codes.',
    'Show "-" for empty values, and give each data screen loading, empty and error states.',
    'Use the theme tokens in src/styles.css; do not add a second design system.',
    'Put API calls in services, never in templates, and keep a typed model for each response.',
    'Keep credentials in .env.local or on the server. Everything in public/ is downloadable.',
  ];

  constructor() {
    const destroyRef = inject(DestroyRef);
    window.scrollTo({ top: 0 });

    afterNextRender(() => {
      const hash = this.document.location.hash.slice(1);
      if (this.sections.some((section) => section.id === hash)) {
        this.document.getElementById(hash)?.scrollIntoView();
      }

      // Marks the section being read in the table of contents.
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.active.set(entry.target.id);
            }
          }
        },
        { rootMargin: '-20% 0px -70% 0px' },
      );
      for (const section of this.sections) {
        const element = this.document.getElementById(section.id);
        if (element) {
          observer.observe(element);
        }
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** A plain `#id` link would resolve against the base href and leave the page. */
  protected goTo(event: Event, id: string): void {
    event.preventDefault();
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(history.state, '', `${this.document.location.pathname}#${id}`);
    this.active.set(id);
  }
}
