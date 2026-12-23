import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { PageIntroComponent } from '@shared/components/page-intro/page-intro.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { StudentStory } from '../../models/why-malaysia.model';
import { WhyMalaysiaContentService } from '../../services/why-malaysia-content.service';

@Component({
  selector: 'app-student-stories',
  imports: [BreadcrumbsComponent, PageBannerComponent, PageIntroComponent, ToastComponent],
  templateUrl: './student-stories.component.html',
})
export class StudentStoriesComponent {
  protected readonly state = toSignal(inject(WhyMalaysiaContentService).stories(), {
    initialValue: { content: null, error: false, loading: true },
  });

  protected readonly notice = signal('');

  constructor() {
    window.scrollTo({ top: 0 });
  }

  protected watch(story: StudentStory): void {
    if (story.video_url) {
      window.open(story.video_url, '_blank', 'noopener');
    } else {
      this.notice.set(`${story.name}'s video has not been added yet.`);
    }
  }

  /** First and last initials, shown while there is no photo. */
  protected initials(name: string): string {
    const words = name.split(' ');
    return `${words[0][0]}${words.length > 1 ? words[words.length - 1][0] : ''}`;
  }
}
