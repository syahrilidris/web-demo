import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputFieldComponent } from '@shared/components/form/input/input-field.component';
import { SelectComponent } from '@shared/components/form/select/select.component';
import { ButtonComponent } from '@shared/components/ui/button/button.component';
import {
  LandingContent,
  LandingFilter,
  LandingImage,
} from '../../models/landing-content.model';
import { runLandingMotion } from '../../motion/landing-motion';

@Component({
  selector: 'app-hero-section',
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    InputFieldComponent,
    SelectComponent,
  ],
  templateUrl: './hero-section.component.html',
  styles: `
    .hero-bg {
      opacity: 0;
      will-change: transform, opacity;
      transform-origin: center center;
    }
    .hero-bg:first-child {
      opacity: 1;
    }
    .hero-reel-fill {
      transform: scaleX(0);
      will-change: transform;
    }
  `,
})
export class HeroSectionComponent {
  @Input({ required: true }) hero!: LandingContent['hero'];

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitted = signal(false);

  protected readonly form = new FormGroup({
    query: new FormControl('', { nonNullable: true }),
    programme: new FormControl('', { nonNullable: true }),
    university: new FormControl('', { nonNullable: true }),
  });

  protected get titleLines(): string[] {
    return this.hero.title.split('\n');
  }

  protected get bgImages(): LandingImage[] {
    if (this.hero.images?.length) {
      return this.hero.images;
    }
    return [this.hero.image];
  }

  constructor() {
    afterNextRender(() => {
      const root = this.host.nativeElement;
      const revert = runLandingMotion(root, ({ gsap, ScrollTrigger }) => {
        const copy = root.querySelector('.hero-copy');
        const search = root.querySelector('#search');
        const slidesRoot = root.querySelector('.hero-slides');
        const slides = Array.from(
          root.querySelectorAll('.hero-bg'),
        ) as HTMLElement[];
        const fills = Array.from(
          root.querySelectorAll('.hero-reel-fill'),
        ) as HTMLElement[];
        const reels = Array.from(
          root.querySelectorAll('[data-hero-reel]'),
        ) as HTMLElement[];
        const orbs = Array.from(root.querySelectorAll('.hero-orb')) as HTMLElement[];

        if (copy) {
          const enter = gsap.timeline({ defaults: { ease: 'power3.out' } });
          enter.from(copy.children, {
            opacity: 0,
            y: 28,
            duration: 0.85,
            stagger: 0.12,
            clearProps: 'transform',
          });
          if (search) {
            enter.from(
              search,
              {
                opacity: 0,
                y: 20,
                duration: 0.7,
                clearProps: 'transform',
              },
              '-=0.35',
            );
          }
        }

        orbs.forEach((orb, index) => {
          gsap.to(orb, {
            y: index % 2 === 0 ? 18 : -14,
            x: index % 2 === 0 ? 10 : -8,
            duration: 3.2 + index * 0.4,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        });

        const hold = 5.5;
        const fade = 1.25;
        const zoom = 1.14;
        let activeTl: gsap.core.Timeline | null = null;

        const showSlide = (index: number) => {
          slides.forEach((slide, slideIndex) => {
            gsap.set(slide, {
              opacity: slideIndex === index ? 1 : 0,
              zIndex: slideIndex === index ? 1 : 0,
              scale: 1.05,
            });
          });
          fills.forEach((fill, fillIndex) => {
            gsap.set(fill, {
              scaleX: fillIndex < index ? 1 : 0,
              transformOrigin: 'left center',
            });
          });
        };

        const play = (index: number) => {
          if (slides.length === 0) {
            return;
          }

          activeTl?.kill();
          const current = ((index % slides.length) + slides.length) % slides.length;
          const next = (current + 1) % slides.length;
          showSlide(current);

          if (slides.length === 1) {
            activeTl = gsap.timeline({ repeat: -1, yoyo: true });
            activeTl.to(slides[0], {
              scale: zoom,
              duration: hold,
              ease: 'none',
            });
            if (fills[0]) {
              activeTl.fromTo(
                fills[0],
                { scaleX: 0 },
                { scaleX: 1, duration: hold, ease: 'none' },
                0,
              );
            }
            return;
          }

          activeTl = gsap.timeline({
            onComplete: () => play(next),
          });

          activeTl.fromTo(
            slides[current],
            { scale: 1.05 },
            { scale: zoom, duration: hold + fade, ease: 'none' },
            0,
          );

          if (fills[current]) {
            activeTl.fromTo(
              fills[current],
              { scaleX: 0 },
              { scaleX: 1, duration: hold, ease: 'none' },
              0,
            );
          }

          activeTl.set(
            slides[next],
            { zIndex: 2, opacity: 0, scale: 1.05 },
            hold,
          );
          activeTl.to(
            slides[next],
            { opacity: 1, duration: fade, ease: 'power2.inOut' },
            hold,
          );
          activeTl.set(
            slides[current],
            { opacity: 0, zIndex: 0 },
            hold + fade,
          );
        };

        play(0);

        const onReelClick = (event: Event) => {
          const target = event.currentTarget as HTMLElement;
          const index = Number(target.getAttribute('data-hero-reel'));
          if (Number.isFinite(index)) {
            play(index);
          }
        };

        reels.forEach((reel) => reel.addEventListener('click', onReelClick));

        if (slidesRoot) {
          gsap.fromTo(
            slidesRoot,
            { scale: 1 },
            {
              scale: 1.06,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }

        ScrollTrigger.refresh();

        this.destroyRef.onDestroy(() => {
          activeTl?.kill();
          reels.forEach((reel) => reel.removeEventListener('click', onReelClick));
        });
      });

      this.destroyRef.onDestroy(revert);
    });
  }

  protected accentIn(line: string): string | null {
    if (line.includes('Demo')) {
      return 'Demo';
    }
    return null;
  }

  protected beforeAccent(line: string, accent: string): string {
    return line.slice(0, line.indexOf(accent));
  }

  protected afterAccent(line: string, accent: string): string {
    return line.slice(line.indexOf(accent) + accent.length);
  }

  protected onSubmit(): void {
    this.submitted.set(true);
  }

  protected selectedLabel(filter: LandingFilter): string {
    const value = String(this.form.get(filter.id)?.value ?? '');
    return filter.options.find((option) => option.value === value)?.label || filter.placeholder;
  }
}
