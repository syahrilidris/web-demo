import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type LandingMotionSetup = (api: {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
}) => void;

/** Run motion only when the user allows it. Content stays visible without JS. */
export function runLandingMotion(scope: Element, setup: LandingMotionSetup): () => void {
  const mm = gsap.matchMedia();

  mm.add(
    {
      reduce: '(prefers-reduced-motion: reduce)',
      motion: '(prefers-reduced-motion: no-preference)',
    },
    (context) => {
      if (!context.conditions?.['motion']) {
        return;
      }
      setup({ gsap, ScrollTrigger });
    },
    scope,
  );

  return () => mm.revert();
}

/** Subtle scroll reveals for section blocks. Content starts visible; only enhances. */
export function revealLandingSections(scope: Element): () => void {
  return runLandingMotion(scope, ({ gsap }) => {
    const sections = Array.from(scope.querySelectorAll('[data-reveal]')) as HTMLElement[];

    sections.forEach((section) => {
      const items = Array.from(
        section.querySelectorAll('[data-reveal-item]'),
      ) as HTMLElement[];
      const targets = items.length > 0 ? items : [section];

      gsap.from(targets, {
        opacity: 0,
        y: 40,
        duration: 1.35,
        ease: 'power3.out',
        stagger: 0.14,
        immediateRender: false,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
      });
    });
  });
}
