import { runLandingMotion } from './landing-motion';

export interface HomeV2Motion {
  goToStep(index: number): void;
  revert(): void;
}

/**
 * Choreography for /v2. The page is complete without it; `revert` removes every
 * tween, scroll trigger, listener and layout class it added.
 */
export function runHomeV2Motion(root: HTMLElement, onStep: (index: number) => void): HomeV2Motion {
  const undo: (() => void)[] = [];
  let goToStep = (index: number) => {
    root.querySelectorAll('[data-card]')[index]?.scrollIntoView({ block: 'center' });
  };

  const revert = runLandingMotion(root, ({ gsap, ScrollTrigger }) => {
    const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
    const done = 'transform,opacity';

    // Hero entrance.
    gsap
      .timeline({ defaults: { ease: 'power4.out' } })
      .from(all('[data-word-up]'), { yPercent: 115, duration: 1, stagger: 0.07, clearProps: done }, 0.1)
      .from(all('[data-enter]'), { y: 22, opacity: 0, duration: 0.7, stagger: 0.12, clearProps: done }, 0.25)
      .from(all('[data-hero-art]'), { y: 60, opacity: 0, scale: 0.94, duration: 1.1, clearProps: done }, 0.2);

    all('[data-draw]').forEach((path) => {
      gsap.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, delay: 1.1, ease: 'power2.inOut' });
    });

    all('[data-orb]').forEach((orb, i) => {
      gsap.to(orb, { x: i % 2 ? -50 : 50, y: i % 2 ? -30 : 30, duration: 8 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });

    // Apply journey: vertical scrolling drives the steps sideways. Set up before
    // the triggers below it, because it changes the page height.
    const journey = root.querySelector<HTMLElement>('[data-journey]');
    const track = journey?.querySelector<HTMLElement>('[data-track]');
    if (journey && track) {
      const responsive = gsap.matchMedia();
      undo.push(() => responsive.revert());
      responsive.add('(min-width: 1024px) and (min-height: 720px)', () => {
        const cards = journey.querySelectorAll('[data-card]').length;
        const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
        const size = () => (journey.style.height = `${window.innerHeight - 64 + distance()}px`);
        journey.classList.add('is-horizontal');
        size();
        ScrollTrigger.addEventListener('refreshInit', size);

        const scroll = { trigger: journey, start: 'top 64px', end: () => `+=${distance()}`, scrub: 0.4, invalidateOnRefresh: true };
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: { ...scroll, onUpdate: (self) => onStep(Math.round(self.progress * (cards - 1))) },
        });
        gsap.to(journey.querySelector('[data-journey-bar]'), { scaleX: 1, ease: 'none', scrollTrigger: { ...scroll } });

        goToStep = (index) => {
          const { start, end } = tween.scrollTrigger!;
          window.scrollTo({ top: start + ((end - start) * index) / (cards - 1), behavior: 'smooth' });
        };

        return () => {
          ScrollTrigger.removeEventListener('refreshInit', size);
          journey.classList.remove('is-horizontal');
          journey.style.height = '';
        };
      });
    }

    all('[data-rise]').forEach((el) => {
      gsap.from(el, { y: 44, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: done, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    all('[data-group]').forEach((group) => {
      gsap.from(group.querySelectorAll('[data-item]'), { y: 48, opacity: 0, duration: 0.7, stagger: 0.09, ease: 'power3.out', clearProps: done, scrollTrigger: { trigger: group, start: 'top 86%', once: true } });
    });

    all('[data-parallax]').forEach((img) => {
      gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    all('[data-float]').forEach((el) => gsap.to(el, { y: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    all('[data-packet]').forEach((el) => gsap.fromTo(el, { left: '0%' }, { left: '100%', duration: 2, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.4 }));
    all('[data-bar]').forEach((el) => gsap.from(el, { scaleX: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

    // Campus opens from a framed card to full bleed.
    all('[data-campus]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(6% 5% 0% 5% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 20%', scrub: true } });
    });
    all('[data-closing]').forEach((el) => {
      gsap.from(el, { scale: 0.92, duration: 0.9, ease: 'power3.out', clearProps: done, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // Buttons lean toward a real pointer.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      all('[data-magnet]').forEach((el) => {
        const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
        const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
        const move = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          x(((event.clientX - box.left) / box.width - 0.5) * 16);
          y(((event.clientY - box.top) / box.height - 0.5) * 12);
        };
        const leave = () => (x(0), y(0));
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        undo.push(() => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerleave', leave);
        });
      });
    }

    // Hero status cards drift against the pointer.
    const hero = root.querySelector<HTMLElement>('[data-hero]');
    if (hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const layers = all('[data-depth]').map((el) => ({
        depth: Number(el.dataset['depth']),
        x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }),
      }));
      const drift = (event: PointerEvent) => {
        const box = hero.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        layers.forEach((layer) => (layer.x(x * layer.depth), layer.y(y * layer.depth)));
      };
      hero.addEventListener('pointermove', drift);
      undo.push(() => hero.removeEventListener('pointermove', drift));
    }

    ScrollTrigger.refresh();
  });

  return {
    goToStep: (index) => goToStep(index),
    revert: () => {
      undo.forEach((step) => step());
      revert();
    },
  };
}
