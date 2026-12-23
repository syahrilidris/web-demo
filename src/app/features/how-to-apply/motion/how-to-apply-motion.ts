import { runLandingMotion } from '@features/landing/motion/landing-motion';

/**
 * How to Apply choreography. Everything is visible without it; the returned
 * function removes every tween and scroll trigger.
 */
export function runHowToApplyMotion(root: HTMLElement): () => void {
  // Undoes the changes GSAP does not track: rewritten numbers and marker classes.
  const restore: (() => void)[] = [];

  const revert = runLandingMotion(root, ({ gsap, ScrollTrigger }) => {
    const all = <T extends Element = HTMLElement>(selector: string, from: ParentNode = root) =>
      Array.from(from.querySelectorAll<T>(selector));

    // Opening: banner, then breadcrumb and intro.
    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from(all('app-page-banner img'), { scale: 1.12, duration: 1.6, clearProps: 'transform' })
      .from(all('app-page-banner h1, app-page-banner h1 + div'), { y: 24, opacity: 0, stagger: 0.12, duration: 0.7, clearProps: 'all' }, 0.15)
      .from(all('[data-enter]'), { y: 20, opacity: 0, stagger: 0.12, duration: 0.6, clearProps: 'all' }, 0.35);

    // Key numbers rise together and the figures count up to their exact text.
    const stats = all('[data-stats]')[0];
    if (stats) {
      const trigger = { trigger: stats, start: 'top 88%', once: true };
      gsap.from(all('[data-stat]'), { y: 28, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out', clearProps: 'all', scrollTrigger: trigger });

      for (const value of all('[data-stat-value]')) {
        const text = value.textContent ?? '';
        const match = text.trim().match(/^([\d,]+)(.*)$/);
        if (!match) {
          continue;
        }
        const target = Number(match[1].replace(/,/g, ''));
        const counter = { n: 0 };
        restore.push(() => (value.textContent = text));
        gsap.to(counter, {
          n: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: trigger,
          onStart: () => (value.textContent = '0' + match[2]),
          onUpdate: () => (value.textContent = Math.round(counter.n).toLocaleString('en-US') + match[2]),
          onComplete: () => (value.textContent = text),
        });
      }
    }

    // Each step: card slides in from its photo's side, photo is uncovered, text follows.
    all('[data-step]').forEach((step, index) => {
      const fromLeft = index % 2 === 0;
      const card = all('[data-card]', step);
      const media = all('[data-media]', step);

      gsap
        .timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: step, start: 'top 82%', once: true } })
        .from(card, { x: fromLeft ? -48 : 48, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' })
        .fromTo(
          media,
          { clipPath: fromLeft ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power2.inOut', clearProps: 'clipPath' },
          0.1,
        )
        .from(all('[data-line]', step), { y: 18, opacity: 0, duration: 0.45, stagger: 0.07, clearProps: 'all' }, 0.3)
        .from(all('[data-check]', step), { scale: 0, duration: 0.4, stagger: 0.1, ease: 'back.out(2)', clearProps: 'transform' }, 0.65);

      // Gentle parallax inside the photo frame; the extra scale hides the edges.
      gsap.fromTo(
        all('[data-photo]', step),
        { yPercent: -5, scale: 1.12 },
        { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: true } },
      );

      // The timeline fills as the reader moves down, lighting each number on arrival.
      const rail = all('[data-rail]', step);
      if (rail.length) {
        gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: step, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } });
      }
      const marker = all('[data-marker]', step)[0];
      if (marker) {
        marker.classList.add('is-pending');
        restore.push(() => marker.classList.remove('is-pending'));
        ScrollTrigger.create({
          trigger: step,
          start: 'top 62%',
          onEnter: () => marker.classList.remove('is-pending'),
          onLeaveBack: () => marker.classList.add('is-pending'),
        });
      }
    });

    gsap.from(all('[data-closing]'), {
      y: 36,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'all',
      scrollTrigger: { trigger: all('[data-closing]')[0], start: 'top 92%', once: true },
    });
  });

  return () => {
    revert();
    restore.forEach((undo) => undo());
  };
}
