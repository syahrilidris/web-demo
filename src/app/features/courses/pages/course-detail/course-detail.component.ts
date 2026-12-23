import { CATALOG_PATHS } from '@shared/tokens/catalog-paths';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BreadcrumbsComponent, Crumb } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { DetailCardComponent, DetailField } from '@shared/components/detail-card/detail-card.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { WishlistButtonComponent } from '../../components/wishlist-button/wishlist-button.component';
import { Intake, hasOpenIntake, intakeStatus } from '../../models/course.model';
import { CourseCatalogService } from '../../services/course-catalog.service';

type Tab = 'details' | 'intakes';

@Component({
  selector: 'app-course-detail',
  imports: [
    DatePipe,
    RouterLink,
    BreadcrumbsComponent,
    DetailCardComponent,
    ToastComponent,
    WishlistButtonComponent,
  ],
  templateUrl: './course-detail.component.html',
})
export class CourseDetailComponent {
  protected readonly paths = inject(CATALOG_PATHS);
  private readonly route = inject(ActivatedRoute);

  protected readonly state = toSignal(inject(CourseCatalogService).state(), {
    initialValue: { catalog: null, error: false, loading: true },
  });
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  private readonly query = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'details', label: 'Details' },
    { id: 'intakes', label: 'Intakes' },
  ];
  protected readonly tab = computed<Tab>(() => (this.query().get('tab') === 'intakes' ? 'intakes' : 'details'));
  protected readonly notice = signal('');
  protected readonly status = intakeStatus;

  /** The course for the URL slug (or numeric id), with everything the page shows. */
  protected readonly view = computed(() => {
    const catalog = this.state().catalog;
    const key = this.params().get('slugOrId');
    const course = catalog?.courses.find((c) => c.slug === key || String(c.id) === key);
    if (!catalog || !course) {
      return null;
    }
    const institution = catalog.institutions.find((i) => i.id === course.ihe_id);
    const field = catalog.fields.find((f) => f.code === course.nec_field);
    const duration = course.duration ? `${course.duration} months` : '';

    const crumbs: Crumb[] = [
      { label: 'Field of study', link: this.paths.fields },
      { label: 'Courses', link: this.paths.listing, queryParams: { nec_field: course.nec_field } },
      { label: course.name },
    ];
    const overview: DetailField[] = [
      { label: 'Name of institution', value: institution?.name },
      { label: 'Qualification', value: course.qualification },
      { label: 'Course duration', value: duration },
    ];
    const study: DetailField[] = [
      { label: 'Field of study', value: field?.label },
      { label: 'Specialisation', value: course.nec_detail },
    ];
    const requirements: DetailField[] = [
      { label: 'Entry requirements', value: course.entry_requirements },
      { label: 'English requirement', value: course.english_requirement },
    ];
    const finance: DetailField[] = [
      { label: 'Scholarship', value: course.scholarship },
      { label: 'Scholarship URL', value: course.scholarship_url, href: true },
    ];

    return {
      course,
      institution,
      duration,
      open: hasOpenIntake(course),
      crumbs,
      overview,
      study,
      requirements,
      finance,
    };
  });

  constructor() {
    window.scrollTo({ top: 0 });
  }

  protected enquire(): void {
    this.notice.set('Course enquiries are coming soon.');
  }

  protected addToQueue(intake: Intake): void {
    this.notice.set(`The application queue is coming soon, so ${intake.name} was not added yet.`);
  }
}
