import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputFieldComponent } from '@shared/components/form/input/input-field.component';
import { SelectComponent } from '@shared/components/form/select/select.component';
import { ButtonComponent } from '@shared/components/ui/button/button.component';
import { LandingFilter } from '../../models/landing-content.model';
import { LandingContentService } from '../../services/landing-content.service';
import { HomeV2Motion, runHomeV2Motion } from '../../motion/home-v2-motion';
import { runHeroNetwork } from '../../motion/hero-network';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=75`;

/** Alternative homepage at /v2. Same content as the homepage, different design. */
@Component({
  selector: 'app-home-v2',
  imports: [ReactiveFormsModule, ButtonComponent, InputFieldComponent, SelectComponent],
  templateUrl: './home-v2.component.html',
  styles: `
    .headline-accent {
      background-image: linear-gradient(100deg, var(--color-brand-500), var(--color-accent-500), var(--color-brand-500));
      background-size: 200% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: shimmer 6s linear infinite;
    }
    .hero-grid {
      background-image: radial-gradient(rgb(95 20 38 / 0.16) 1px, transparent 1px);
      background-size: 26px 26px;
      mask-image: radial-gradient(ellipse at 50% 40%, black 20%, transparent 75%);
    }
    .aurora {
      animation: drift 14s ease-in-out infinite alternate;
    }
    .aurora-b {
      animation-duration: 18s;
      animation-delay: -6s;
    }
    .aurora-c {
      animation-duration: 22s;
      animation-delay: -11s;
    }
    .marquee-track {
      animation: marquee 34s linear infinite;
    }
    .marquee:hover .marquee-track {
      animation-play-state: paused;
    }
    .bob {
      animation: bob 3.6s ease-in-out infinite;
    }
    .pulse {
      animation: pulse-ring 2s ease-out infinite;
    }
    .flow {
      animation: flow 1.2s linear infinite;
    }
    .fly {
      animation: fly 7s ease-in-out infinite;
    }
    @keyframes bob {
      50% {
        translate: 0 -7px;
      }
    }
    @keyframes pulse-ring {
      from {
        box-shadow: 0 0 0 0 rgb(247 159 45 / 0.7);
      }
      to {
        box-shadow: 0 0 0 10px rgb(247 159 45 / 0);
      }
    }
    @keyframes flow {
      to {
        stroke-dashoffset: -24;
      }
    }
    @keyframes fly {
      0% {
        left: 2.5rem;
      }
      85%,
      100% {
        left: calc(100% - 4.5rem);
      }
    }
    @keyframes shimmer {
      to {
        background-position: -200% 0;
      }
    }
    @keyframes drift {
      from {
        transform: translate3d(-6%, -4%, 0) scale(0.9);
      }
      to {
        transform: translate3d(14%, 12%, 0) scale(1.18);
      }
    }
    @keyframes marquee {
      to {
        transform: translateX(-50%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .headline-accent,
      .aurora,
      .bob,
      .pulse,
      .flow,
      .fly,
      .marquee-track {
        animation: none;
      }
    }
    /* Added by the motion script on large screens; otherwise the steps are a grid. */
    .is-horizontal .journey-pin {
      position: sticky;
      top: 4rem;
      height: calc(100svh - 4rem);
      overflow: hidden;
      padding-block: 1.25rem;
    }
    .is-horizontal .journey-track {
      display: flex;
      width: max-content;
      flex-shrink: 0;
    }
    .is-horizontal .journey-card {
      width: 380px;
    }
    .is-horizontal .journey-nav {
      display: flex;
    }
    .is-horizontal .journey-progress {
      display: block;
    }
  `,
})
export class HomeV2Component {
  protected readonly state = toSignal(inject(LandingContentService).state(), {
    initialValue: { content: null, error: false, loading: true },
  });
  protected readonly heroImages = computed(() => {
    const hero = this.state().content?.hero;
    return hero ? (hero.images?.length ? hero.images : [hero.image]) : [];
  });

  protected readonly universities = computed(
    () => this.state().content?.hero.search.filters.find((filter) => filter.id === 'university')?.options ?? [],
  );

  protected readonly slide = signal(0);
  protected readonly paused = signal(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  protected readonly capability = signal(0);
  protected readonly journeyStep = signal(0);
  protected readonly openAudience = signal(0);
  protected readonly openFaq = signal<number | null>(0);
  protected readonly submitted = signal(false);

  protected readonly form = new FormGroup({
    query: new FormControl('', { nonNullable: true }),
    programme: new FormControl('', { nonNullable: true }),
    university: new FormControl('', { nonNullable: true }),
  });

  protected readonly benefitSpan = ['md:col-span-4', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-6'];
  protected readonly benefitTone = [
    'border-brand-100 bg-gradient-to-br from-white via-brand-50 to-brand-100 dark:border-white/10 dark:from-white/5 dark:via-brand-900/30 dark:to-brand-900/50',
    'border-[#dbe4ff] bg-gradient-to-b from-[#e8eeff] to-white dark:border-white/10 dark:from-[#4154d6]/20 dark:to-white/5',
    'border-emerald-100 bg-gradient-to-b from-emerald-50 to-white dark:border-white/10 dark:from-emerald-500/10 dark:to-white/5',
    'border-accent-500 bg-gradient-to-br from-[#ffc46b] to-accent-500 text-brand-950',
    'border-gray-200 bg-white dark:border-white/10 dark:bg-white/5',
    'border-transparent bg-gradient-to-r from-brand-800 via-[#6d1d52] to-[#2f2a6b] text-white',
  ];
  protected readonly trackingSteps = [
    ['Submitted', '✓', 'bg-emerald-500'],
    ['In review', '✓', 'bg-accent-500'],
    ['Offer', '★', 'bg-brand-500'],
  ];
  protected readonly profileChips = [
    ['Academic history', 'top-1 left-4'],
    ['Documents', 'top-6 right-4'],
    ['Preferences', 'bottom-2 left-6'],
  ];
  protected readonly arrivalStops = ['Offer accepted', 'Student pass', 'Arrival', 'First term'];
  /** Match, one application, tracking, profile, campus, arrival. */
  protected readonly benefitIcons = [
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12h.01',
    'M22 2 11 13M22 2l-7 20-4-9-9-4z',
    'M3 12h4l3-8 4 16 3-8h4',
    'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
    'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    'M2 16l20-7-2-3-6 1-6-4-2 1 3 5-4 2-3-2-1 1zM4 21h16',
  ];
  protected readonly audiencePhotos = [photo('1517486808906-6ca8b3f04846'), photo('1541339907198-e08756dedf3f')];
  protected readonly accountFields = [['Full name', 'Aisha Rahman'], ['Email', 'aisha@example.com'], ['Password', '••••••••']];
  protected readonly courses = [
    ['Bachelor of Computer Science', 'Universiti Malaya · 3 years'],
    ['Bachelor of Software Engineering', 'UKM · 4 years'],
    ['Bachelor of Data Science', 'USM · 4 years'],
  ];
  protected readonly decisions = [
    ['Universiti Malaya', 'Offer'],
    ['Universiti Kebangsaan Malaysia', 'In review'],
    ['Universiti Sains Malaysia', 'Submitted'],
  ];

  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private motion?: HomeV2Motion;
  private stopNetwork?: () => void;
  private observer?: IntersectionObserver;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    window.scrollTo({ top: 0 });
    // The page block exists only once the content has loaded.
    afterRenderEffect(() => {
      const root = this.page()?.nativeElement;
      if (!root || this.motion) {
        return;
      }
      this.motion = runHomeV2Motion(root, (step) => this.journeyStep.set(step));
      const canvas = root.querySelector<HTMLCanvasElement>('[data-network]');
      const hero = root.querySelector<HTMLElement>('[data-hero]');
      if (canvas && hero) {
        this.stopNetwork = runHeroNetwork(canvas, hero);
      }
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.capability.set(Number((entry.target as HTMLElement).dataset['index']));
            }
          }
        },
        { rootMargin: '0px 0px -30% 0px' },
      );
      root.querySelectorAll('[data-capability]').forEach((el) => this.observer?.observe(el));
      this.schedule();
    });
    inject(DestroyRef).onDestroy(() => {
      clearInterval(this.timer);
      this.observer?.disconnect();
      this.motion?.revert();
      this.stopNetwork?.();
    });
  }

  protected lines(text: string): string[] {
    return text.split('\n');
  }

  protected words(text: string): string[] {
    return text.split(' ');
  }

  protected padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  protected showSlide(index: number): void {
    this.slide.set(index);
    this.schedule();
  }

  protected togglePlay(): void {
    this.paused.update((paused) => !paused);
    this.schedule();
  }

  protected goToStep(index: number): void {
    this.motion?.goToStep(index);
  }

  protected toggleFaq(index: number): void {
    this.openFaq.update((open) => (open === index ? null : index));
  }

  /** In-page links: with a <base href>, a bare "#id" would leave this route. */
  protected jump(event: Event, href: string): void {
    if (!href.startsWith('#')) {
      return;
    }
    event.preventDefault();
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }

  /** Position of the pointer spotlight on benefit cards. */
  protected spot(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - box.left}px`);
    card.style.setProperty('--y', `${event.clientY - box.top}px`);
  }

  protected onSubmit(): void {
    this.submitted.set(true);
  }

  protected selectedLabel(filter: LandingFilter): string {
    const value = String(this.form.get(filter.id)?.value ?? '');
    return filter.options.find((option) => option.value === value)?.label || filter.placeholder;
  }

  private schedule(): void {
    clearInterval(this.timer);
    if (this.paused()) {
      return;
    }
    this.timer = setInterval(() => this.slide.update((i) => (i + 1) % Math.max(1, this.heroImages().length)), 5500);
  }
}
