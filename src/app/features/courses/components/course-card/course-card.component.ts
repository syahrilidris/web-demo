import { CATALOG_PATHS } from '@shared/tokens/catalog-paths';
import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course, CourseInstitution } from '../../models/course.model';
import { WishlistButtonComponent } from '../wishlist-button/wishlist-button.component';

@Component({
  selector: 'app-course-card',
  imports: [RouterLink, WishlistButtonComponent],
  templateUrl: './course-card.component.html',
  host: { class: 'block h-full' },
})
export class CourseCardComponent {
  @Input({ required: true }) course!: Course;
  @Input() institution?: CourseInstitution;
  /** Field-of-study artwork; empty shows the Demo placeholder. */
  @Input() image = '';
  protected readonly paths = inject(CATALOG_PATHS);
}
