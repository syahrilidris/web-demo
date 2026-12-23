import { AfterViewInit, Directive, ElementRef, Input, OnChanges, OnDestroy, inject } from '@angular/core';
import gsap from 'gsap';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fade and rise on entry. The number is the position in a staggered group. */
@Directive({ selector: '[aoReveal]' })
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input('aoReveal') order: number | string = 0;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private tween?: gsap.core.Tween;

  ngAfterViewInit(): void {
    if (prefersReducedMotion()) {
      return;
    }
    this.tween = gsap.from(this.host.nativeElement, {
      opacity: 0,
      y: 18,
      duration: 0.55,
      ease: 'power3.out',
      delay: Math.min(Number(this.order) || 0, 12) * 0.06,
      clearProps: 'opacity,transform',
    });
  }

  ngOnDestroy(): void {
    this.tween?.kill();
  }
}

/** Grows a chart bar from its baseline: `x` for horizontal bars, `y` for columns. */
@Directive({ selector: '[aoGrow]' })
export class GrowDirective implements AfterViewInit, OnDestroy {
  @Input('aoGrow') axis: 'x' | 'y' = 'x';
  @Input() growOrder = 0;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private tween?: gsap.core.Tween;

  ngAfterViewInit(): void {
    if (prefersReducedMotion()) {
      return;
    }
    this.tween = gsap.from(this.host.nativeElement, {
      [this.axis === 'x' ? 'scaleX' : 'scaleY']: 0,
      transformOrigin: this.axis === 'x' ? 'left center' : 'center bottom',
      duration: 0.9,
      ease: 'power3.out',
      delay: 0.2 + this.growOrder * 0.07,
      clearProps: 'transform',
    });
  }

  ngOnDestroy(): void {
    this.tween?.kill();
  }
}

/** Counts up to a number. */
@Directive({ selector: '[aoCountUp]' })
export class CountUpDirective implements OnChanges, OnDestroy {
  @Input('aoCountUp') value = 0;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private tween?: gsap.core.Tween;
  private shown = 0;

  ngOnChanges(): void {
    this.tween?.kill();
    if (prefersReducedMotion()) {
      this.write(this.value);
      return;
    }
    const counter = { n: this.shown };
    this.write(counter.n);
    this.tween = gsap.to(counter, {
      n: this.value,
      duration: 1.1,
      ease: 'power2.out',
      onUpdate: () => this.write(counter.n),
    });
  }

  ngOnDestroy(): void {
    this.tween?.kill();
  }

  private write(n: number): void {
    this.shown = n;
    this.host.nativeElement.textContent = Math.round(n).toLocaleString('en-MY');
  }
}
