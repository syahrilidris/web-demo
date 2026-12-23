import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Input,
} from '@angular/core';
import { ButtonComponent } from '@shared/components/ui/button/button.component';
import { LandingContent } from '../../models/landing-content.model';
import { runLandingMotion } from '../../motion/landing-motion';

@Component({
  selector: 'app-campus-section',
  imports: [ButtonComponent],
  templateUrl: './campus-section.component.html',
})
export class CampusSectionComponent {
  @Input({ required: true }) campus!: LandingContent['campus'];

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const root = this.host.nativeElement;
      const revert = runLandingMotion(root, ({ gsap }) => {
        const copy = root.querySelector('.campus-copy');
        const image = root.querySelector('.campus-media img');
        if (!copy) {
          return;
        }

        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: {
              trigger: root,
              start: 'top 70%',
              once: true,
            },
          })
          .from(copy.children, {
            opacity: 0,
            y: 36,
            duration: 0.9,
            stagger: 0.14,
            clearProps: 'transform',
          })
          .from(
            image,
            {
              scale: 1.08,
              duration: 1.2,
              ease: 'power2.out',
              clearProps: 'transform',
            },
            0,
          );
      });

      this.destroyRef.onDestroy(revert);
    });
  }
}
