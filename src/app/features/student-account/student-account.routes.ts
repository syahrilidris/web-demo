import { Routes } from '@angular/router';

/** Student panel, mounted at `/customer`. Applications and Enquiries are the Admission Office pages. */
export const STUDENT_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/student-dashboard/student-dashboard.component').then((m) => m.StudentDashboardComponent),
    title: 'My Account | Demo',
  },
  {
    path: 'applications',
    loadComponent: () => import('../admission-office/pages/process-applications/process-applications.component').then((m) => m.ProcessApplicationsComponent),
    data: { role: 'student', base: '/customer/applications' },
    title: 'Applications | Demo',
  },
  {
    path: 'applications/:id',
    loadComponent: () => import('../admission-office/pages/process-applications/process-applications.component').then((m) => m.ProcessApplicationsComponent),
    data: { role: 'student', base: '/customer/applications' },
    title: 'Applications | Demo',
  },
  {
    path: 'enquiries',
    loadComponent: () => import('../admission-office/pages/enquiries/enquiries.component').then((m) => m.EnquiriesComponent),
    title: 'Enquiries | Demo',
  },
  {
    path: 'wishlist',
    loadComponent: () => import('./pages/saved-courses/saved-courses.component').then((m) => m.SavedCoursesComponent),
    title: 'Saved courses | Demo',
  },
  {
    path: 'queue',
    loadComponent: () => import('./pages/application-queue/application-queue.component').then((m) => m.ApplicationQueueComponent),
    title: 'My Queue | Demo',
  },
  {
    path: 'credits',
    loadComponent: () => import('./pages/application-credits/application-credits.component').then((m) => m.ApplicationCreditsComponent),
    title: 'Application credits | Demo',
  },
  { path: 'profile', pathMatch: 'full', redirectTo: 'profile/passport' },
  {
    path: 'profile/:section',
    loadComponent: () => import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
    title: 'Profile | Demo',
  },
  {
    path: 'security',
    loadComponent: () => import('./pages/account-security/account-security.component').then((m) => m.AccountSecurityComponent),
    title: 'Login & security | Demo',
  },
  {
    path: 'address',
    loadComponent: () => import('./pages/address-book/address-book.component').then((m) => m.AddressBookComponent),
    title: 'Contact & address | Demo',
  },
  {
    path: 'newsletter',
    loadComponent: () => import('./pages/email-preferences/email-preferences.component').then((m) => m.EmailPreferencesComponent),
    title: 'Email preferences | Demo',
  },
];
