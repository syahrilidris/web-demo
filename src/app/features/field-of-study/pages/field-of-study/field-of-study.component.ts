import { CATALOG_PATHS } from '@shared/tokens/catalog-paths';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { PageIntroComponent } from '@shared/components/page-intro/page-intro.component';
import { FosContentService } from '../../services/fos-content.service';

@Component({
  selector: 'app-field-of-study',
  imports: [RouterLink, BreadcrumbsComponent, PageBannerComponent, PageIntroComponent],
  templateUrl: './field-of-study.component.html',
})
export class FieldOfStudyComponent {
  protected readonly paths = inject(CATALOG_PATHS);
  private readonly fos = inject(FosContentService);

  protected readonly state = toSignal(this.fos.state(), {
    initialValue: { content: null, error: false, loading: true },
  });

  protected countLabel(count: number): string {
    if (count === 0) {
      return 'No programmes available';
    }
    return `${count} ${count === 1 ? 'programme' : 'programmes'} available`;
  }
}
