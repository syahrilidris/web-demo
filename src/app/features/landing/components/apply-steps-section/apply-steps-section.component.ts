import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  NgZone,
  signal,
} from '@angular/core';
import { LandingContent } from '../../models/landing-content.model';
import { runLandingMotion } from '../../motion/landing-motion';

@Component({
  selector: 'app-apply-steps-section',
  templateUrl: './apply-steps-section.component.html',
  styles: `
    .apply-preview-panel {
      transition:
        opacity 320ms ease,
        transform 320ms ease;
    }
    .apply-preview-panel.is-hidden {
      opacity: 0;
      transform: translateY(12px);
      pointer-events: none;
      position: absolute;
      inset: 0;
    }
    .apply-preview-panel.is-active {
      opacity: 1;
      transform: none;
      position: relative;
    }
  `,
})
export class ApplyStepsSectionComponent {
  @Input({ required: true }) apply!: LandingContent['apply'];

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);

  /** Used by click-to-jump while the story is pinned. */
  private pinScrollToIndex: ((index: number) => void) | null = null;

  protected readonly activeIndex = signal(0);

  protected get stepCount(): number {
    return this.apply.steps.length;
  }

  protected get progressPercent(): number {
    if (this.stepCount <= 1) {
      return 100;
    }
    return ((this.activeIndex() + 1) / this.stepCount) * 100;
  }

  protected get totalLabel(): string {
    return String(this.stepCount).padStart(2, '0');
  }

  protected padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  protected selectStep(index: number): void {
    if (this.pinScrollToIndex) {
      this.pinScrollToIndex(index);
      return;
    }
    this.activeIndex.set(index);
  }

  constructor() {
    afterNextRender(() => {
      const root = this.host.nativeElement;
      const revert = runLandingMotion(root, ({ gsap, ScrollTrigger }) => {
        const story = root.querySelector('.apply-story') as HTMLElement | null;
        const steps = Array.from(
          root.querySelectorAll('[data-apply-step]'),
        ) as HTMLElement[];
        if (!story || steps.length === 0) {
          return;
        }

        const setActive = (index: number) => {
          this.zone.run(() => this.activeIndex.set(index));
        };

        const floats = Array.from(
          root.querySelectorAll('.apply-float'),
        ) as HTMLElement[];
        floats.forEach((el: HTMLElement, index: number) => {
          gsap.to(el, {
            y: index % 2 === 0 ? 12 : -10,
            x: index % 2 === 0 ? -6 : 8,
            duration: 3.4 + index * 0.35,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        });

        const mm = gsap.matchMedia();

        const bindPinnedStory = (
          headerOffset: number,
          scrub: number,
          stepScrollRatio: number,
        ) => {
          const shell = story.querySelector('.apply-preview-shell');
          if (shell) {
            gsap.from(shell, {
              opacity: 0,
              y: 28,
              duration: 1.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: story,
                start: 'top 80%',
                once: true,
              },
            });
          }

          const trigger = ScrollTrigger.create({
            trigger: story,
            start: `top top+=${headerOffset}`,
            // ~0.28–0.35vh per step — frequent flips, not a full screen each
            end: () =>
              `+=${Math.max(1, steps.length) * Math.round(window.innerHeight * stepScrollRatio)}`,
            pin: true,
            scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const index = Math.min(
                steps.length - 1,
                Math.max(0, Math.floor(self.progress * steps.length)),
              );
              setActive(index);
            },
          });

          this.pinScrollToIndex = (index: number) => {
            const clamped = Math.min(steps.length - 1, Math.max(0, index));
            const progress =
              steps.length <= 1 ? 0 : (clamped + 0.5) / steps.length;
            const target =
              trigger.start + (trigger.end - trigger.start) * progress;
            window.scrollTo({ top: target, behavior: 'smooth' });
          };

          return () => {
            this.pinScrollToIndex = null;
            trigger.kill();
          };
        };

        mm.add('(min-width: 1024px)', () => bindPinnedStory(80, 0.3, 0.42));
        mm.add('(max-width: 1023px)', () => bindPinnedStory(72, 0.35, 0.45));

        this.destroyRef.onDestroy(() => {
          this.pinScrollToIndex = null;
          mm.revert();
        });
      });

      this.destroyRef.onDestroy(revert);
    });
  }
}
