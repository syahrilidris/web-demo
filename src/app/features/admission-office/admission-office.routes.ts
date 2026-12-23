import { Routes } from '@angular/router';
import { CATALOG_PATHS } from '@shared/tokens/catalog-paths';

export const ADMISSION_OFFICE_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/dashboard' },
  {
    path: 'applications',
    loadComponent: () => import('./pages/process-applications/process-applications.component').then((m) => m.ProcessApplicationsComponent),
    title: 'Process Applications | Demo',
  },
  {
    path: 'applications/:id',
    loadComponent: () => import('./pages/process-applications/process-applications.component').then((m) => m.ProcessApplicationsComponent),
    title: 'Process Applications | Demo',
  },
  {
    path: 'download',
    loadComponent: () => import('./pages/search-applications/search-applications.component').then((m) => m.SearchApplicationsComponent),
    title: 'Search Applications | Demo',
  },
  {
    path: 'download/requests',
    loadComponent: () => import('./pages/download-requests/download-requests.component').then((m) => m.DownloadRequestsComponent),
    title: 'Download Requests | Demo',
  },
  {
    path: 'intakes',
    loadComponent: () => import('./pages/course-intakes/course-intakes.component').then((m) => m.CourseIntakesComponent),
    title: 'Course Intakes | Demo',
  },
  {
    path: 'enquiries',
    loadComponent: () => import('./pages/enquiries/enquiries.component').then((m) => m.EnquiriesComponent),
    title: 'My Enquiries | Demo',
  },
  {
    path: 'api-access',
    loadComponent: () => import('./pages/api-access/api-access.component').then((m) => m.ApiAccessComponent),
    title: 'API Access | Demo',
  },
  {
    path: 'my-courses',
    loadComponent: () => import('./components/public-page-frame').then((m) => m.PublicPageFrameComponent),
    providers: [
      {
        provide: CATALOG_PATHS,
        useValue: {
          home: '/dashboard',
          fields: '/admission-office/my-courses/fields',
          listing: '/admission-office/my-courses',
          course: '/admission-office/my-courses',
        },
      },
    ],
    children: [
      {
        path: '',
        loadComponent: () => import('../courses/pages/course-listing/course-listing.component').then((m) => m.CourseListingComponent),
        title: 'My Courses | Demo',
      },
      {
        path: 'fields',
        loadComponent: () => import('../field-of-study/pages/field-of-study/field-of-study.component').then((m) => m.FieldOfStudyComponent),
        title: 'Field of Study | Demo',
      },
      {
        path: ':slugOrId',
        loadComponent: () => import('../courses/pages/course-detail/course-detail.component').then((m) => m.CourseDetailComponent),
        title: 'Course | Demo',
      },
    ],
  },
  {
    path: 'my-institute',
    loadComponent: () => import('./components/public-page-frame').then((m) => m.PublicPageFrameComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('../institutions/pages/institutions/institutions.component').then((m) => m.InstitutionsComponent),
        title: 'My Institute | Demo',
      },
    ],
  },
];
