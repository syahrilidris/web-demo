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
  selector: 'app-closing-section',
  imports: [ButtonComponent],
  templateUrl: './closing-section.component.html',
})
export class ClosingSectionComponent {
  @Input({ required: true }) closing!: LandingContent['closing'];

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const root = this.host.nativeElement;
      const revert = runLandingMotion(root, ({ gsap }) => {
        const panel = root.querySelector('.closing-panel-content');
        if (!panel) {
          return;
        }

        gsap.from(panel.children, {
          opacity: 0,
          y: 28,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: root,
            start: 'top 75%',
            once: true,
          },
        });
      });

      this.destroyRef.onDestroy(revert);
    });
  }
}
