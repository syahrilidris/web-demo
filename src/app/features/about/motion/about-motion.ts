import { runLandingMotion } from '@features/landing/motion/landing-motion';

/**
 * About page choreography. Everything is visible without it; the returned
 * function removes every tween, scroll trigger and pointer listener.
 */
export function runAboutMotion(root: HTMLElement): () => void {
  // Undoes what GSAP does not track: rewritten numbers and event listeners.
  const undo: (() => void)[] = [];

  const revert = runLandingMotion(root, ({ gsap }) => {
    const all = (selector: string, from: ParentNode = root) => Array.from(from.querySelectorAll<HTMLElement>(selector));

    gsap.to(all('[data-progress]'), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });

    // Hero entrance: headline word by word, then the collage.
    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from(all('[data-enter]'), { y: 20, opacity: 0, duration: 0.6, stagger: 0.12, clearProps: 'transform,opacity' }, 0.1)
      .from(all('[data-title-word]'), { y: 36, opacity: 0, duration: 0.6, stagger: 0.05, clearProps: 'transform,opacity' }, 0.2)
      .from(all('[data-collage]'), { y: 60, opacity: 0, scale: 0.9, duration: 0.9, stagger: 0.15, clearProps: 'transform,opacity' }, 0.35);

    all('[data-orb]').forEach((orb, i) => {
      gsap.to(orb, { x: i % 2 ? -40 : 40, y: i % 2 ? -30 : 30, duration: 7 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });

    // Words brighten as the reader scrolls through them.
    all('[data-read]').forEach((block) => {
      gsap.fromTo(all('[data-word]', block), { opacity: 0.2 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: block, start: 'top 85%', end: 'bottom 55%', scrub: true } });
    });

    all('[data-rise]').forEach((el) => {
      gsap.from(el, { y: 36, opacity: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    all('[data-group]').forEach((group) => {
      gsap.from(all('[data-item]', group), { y: 48, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
    });

    // Numeric figures count up and finish on their exact text.
    for (const value of all('[data-count]')) {
      const text = value.textContent ?? '';
      if (!/^\d+$/.test(text.trim())) {
        continue;
      }
      const counter = { n: 0 };
      undo.push(() => (value.textContent = text));
      gsap.to(counter, {
        n: Number(text),
        duration: 1.4,
        ease: 'power1.inOut',
        scrollTrigger: { trigger: value, start: 'top 90%', once: true },
        onStart: () => (value.textContent = '0'),
        onUpdate: () => (value.textContent = String(Math.round(counter.n))),
        onComplete: () => (value.textContent = text),
      });
    }

    all('[data-parallax]').forEach((img) => {
      gsap.fromTo(img, { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.18, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    gsap.from(all('[data-closing]'), { scale: 0.92, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: all('[data-closing]')[0], start: 'top 88%', once: true } });

    // Pointer effects only where there is a real pointer.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const listen = (el: HTMLElement, type: 'pointermove' | 'pointerleave', handler: (event: PointerEvent) => void) => {
      el.addEventListener(type, handler);
      undo.push(() => el.removeEventListener(type, handler));
    };
    const follow = (el: HTMLElement) => ({
      x: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' }),
    });
    /** Pointer position within an element, from -0.5 to 0.5. */
    const offset = (el: HTMLElement, event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return { x: (event.clientX - box.left) / box.width - 0.5, y: (event.clientY - box.top) / box.height - 0.5 };
    };

    const hero = all('[data-hero]')[0];
    if (hero) {
      const layers = all('[data-float]').map((el) => ({ depth: Number(el.dataset['depth']), ...follow(el) }));
      listen(hero, 'pointermove', (event) => {
        const at = offset(hero, event);
        layers.forEach((layer) => {
          layer.x(at.x * layer.depth);
          layer.y(at.y * layer.depth);
        });
      });
      listen(hero, 'pointerleave', () => layers.forEach((layer) => (layer.x(0), layer.y(0))));
    }

    const magnet = all('[data-magnet]')[0];
    if (magnet) {
      const move = follow(magnet);
      listen(magnet, 'pointermove', (event) => {
        const at = offset(magnet, event);
        move.x(at.x * 18);
        move.y(at.y * 12);
      });
      listen(magnet, 'pointerleave', () => (move.x(0), move.y(0)));
    }
  });

  return () => {
    revert();
    undo.forEach((step) => step());
  };
}
