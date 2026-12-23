import { Routes } from '@angular/router';
import { LandingLayoutComponent } from './landing-layout.component';
import { HomeComponent } from './pages/home/home.component';
import { HomeV2Component } from './pages/home-v2/home-v2.component';
import { AboutComponent } from '@features/about/pages/about/about.component';
import { InstitutionsComponent } from '@features/institutions/pages/institutions/institutions.component';
import { FieldOfStudyComponent } from '@features/field-of-study/pages/field-of-study/field-of-study.component';
import { CourseListingComponent } from '@features/courses/pages/course-listing/course-listing.component';
import { CourseDetailComponent } from '@features/courses/pages/course-detail/course-detail.component';
import { HowToApplyComponent } from '@features/how-to-apply/pages/how-to-apply/how-to-apply.component';
import { FaqComponent } from '@features/faq/pages/faq/faq.component';
import { GuidelinesComponent } from '@features/guidelines/pages/guidelines/guidelines.component';
import { WhyMalaysiaComponent } from '@features/why-malaysia/pages/why-malaysia/why-malaysia.component';
import { StudentStoriesComponent } from '@features/why-malaysia/pages/student-stories/student-stories.component';
import { LegalPageComponent } from '@features/legal/pages/legal-page/legal-page.component';

export const LANDING_ROUTES: Routes = [
  {
    path: '',
    component: LandingLayoutComponent,
    children: [
      {
        path: '',
        component: HomeV2Component,
        title: 'Study in Malaysia | Demo',
      },
      // The previous homepage.
      {
        path: 'v2',
        component: HomeComponent,
        title: 'Study in Malaysia | Demo',
      },
      {
        path: 'about',
        component: AboutComponent,
        title: 'About Us | Demo',
      },
      {
        path: 'why-malaysia',
        component: WhyMalaysiaComponent,
        title: 'Why Malaysia | Demo',
      },
      {
        path: 'what-our-students-say',
        component: StudentStoriesComponent,
        title: 'What Our Students Say | Demo',
      },
      {
        path: 'privacy-policy',
        component: LegalPageComponent,
        title: 'Privacy Policy | Demo',
        data: { doc: 'privacy-policy' },
      },
      {
        path: 'refund-policy',
        component: LegalPageComponent,
        title: 'Refund Policy | Demo',
        data: { doc: 'refund-policy' },
      },
      {
        path: 'terms-of-use',
        component: LegalPageComponent,
        title: 'Terms of Use | Demo',
        data: { doc: 'terms-of-use' },
      },
      {
        path: 'institutions',
        component: InstitutionsComponent,
        title: 'Institutions | Demo',
      },
      {
        path: 'courses',
        component: FieldOfStudyComponent,
        title: 'Field of Study | Demo',
      },
      {
        path: 'courses/listing',
        component: CourseListingComponent,
        title: 'Courses | Demo',
      },
      {
        path: 'courses/:slugOrId',
        component: CourseDetailComponent,
        title: 'Course | Demo',
      },
      {
        path: 'how-to-apply',
        component: HowToApplyComponent,
        title: 'How to Apply | Demo',
      },
      {
        path: 'guidelines',
        component: GuidelinesComponent,
        title: 'Developer Guidelines | Demo',
      },
      {
        path: 'faq',
        component: FaqComponent,
        title: 'FAQ | Demo',
      },
    ],
  },
];
