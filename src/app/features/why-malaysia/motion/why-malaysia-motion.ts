import { runLandingMotion } from '@features/landing/motion/landing-motion';

/**
 * Why Malaysia choreography. Everything is visible without it; the returned
 * function removes every tween and scroll trigger.
 */
export function runWhyMalaysiaMotion(root: HTMLElement): () => void {
  return runLandingMotion(root, ({ gsap }) => {
    const all = (selector: string, from: ParentNode = root) => Array.from(from.querySelectorAll<HTMLElement>(selector));

    // Opening: banner, breadcrumb and intro, then the jump links.
    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from(all('app-page-banner img'), { scale: 1.12, duration: 1.6, clearProps: 'transform' })
      .from(all('app-page-banner h1, app-page-banner h1 + div'), { y: 24, opacity: 0, stagger: 0.12, duration: 0.7, clearProps: 'all' }, 0.15)
      .from(all('[data-enter]'), { y: 20, opacity: 0, stagger: 0.12, duration: 0.6, clearProps: 'all' }, 0.35)
      .from(all('[data-chip]'), { y: 14, opacity: 0, stagger: 0.06, duration: 0.4, clearProps: 'transform,opacity' }, 0.6);

    // Each card rises (the right-hand one slightly later), its photo is uncovered, text follows.
    all('[data-card]').forEach((card, index) => {
      const delay = window.innerWidth >= 768 ? (index % 2) * 0.15 : 0;

      gsap
        .timeline({ delay, defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: card, start: 'top 85%', once: true } })
        .from(card, { y: 56, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' })
        .fromTo(
          all('[data-media]', card),
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power2.inOut', clearProps: 'clipPath' },
          0.1,
        )
        .from(all('[data-line]', card), { y: 16, opacity: 0, duration: 0.45, stagger: 0.07, clearProps: 'all' }, 0.35)
        .from(all('[data-check]', card), { scale: 0, duration: 0.4, stagger: 0.1, ease: 'back.out(2)', clearProps: 'transform' }, 0.65);

      // Gentle parallax inside the photo frame; the extra scale hides the edges.
      gsap.fromTo(
        all('[data-photo]', card),
        { yPercent: -5, scale: 1.12 },
        { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });

    const closing = all('[data-closing]')[0];
    if (closing) {
      gsap.from(closing, { y: 36, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: closing, start: 'top 92%', once: true } });
    }
  });
}
