import { Component, DestroyRef, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ButtonComponent } from '@shared/components/ui/button/button.component';
import { AboutContentService } from '../../services/about-content.service';
import { runAboutMotion } from '../../motion/about-motion';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;

@Component({
  selector: 'app-about',
  imports: [ButtonComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent {
  protected readonly state = toSignal(inject(AboutContentService).state(), {
    initialValue: { content: null, error: false, loading: true },
  });

  /** Panel opened in "Who is behind Demo". */
  protected readonly openPanel = signal(0);
  /** Point being read in "What sets us apart". */
  protected readonly activePoint = signal(0);

  protected readonly behindPhotos = [
    photo('1577931683033-1059552104e0'),
    photo('1523240795612-9a054b0db644'),
    photo('1434030216411-0b793f4b4173'),
  ];
  protected readonly apartPhotos = [
    photo('1522202176988-66273c2fd55f'),
    photo('1577931683033-1059552104e0'),
    photo('1427504494785-3a9ca7044f45'),
    photo('1758270704464-f980b03b9633'),
    photo('1761638499592-944faf6055ea'),
  ];
  /** Form, institutions, live updates, visa. */
  protected readonly statIcons = [
    'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5',
    'M3 9l9-5 9 5zM5 10v8m5-8v8m4-8v8m5-8v8M3 20h18',
    'M3 12h4l3-7 4 14 3-7h4',
    'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 16h8',
  ];

  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private cleanup?: () => void;

  constructor() {
    window.scrollTo({ top: 0 });
    // The page block exists only once the content has loaded.
    afterRenderEffect(() => {
      const root = this.page()?.nativeElement;
      if (!root || this.cleanup) {
        return;
      }
      const stopMotion = runAboutMotion(root);
      // Not motion: the picture must follow the text for everyone.
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.activePoint.set(Number((entry.target as HTMLElement).dataset['index']));
            }
          }
        },
        { rootMargin: '-45% 0px -45% 0px' },
      );
      root.querySelectorAll('[data-point]').forEach((point) => observer.observe(point));
      this.cleanup = () => {
        stopMotion();
        observer.disconnect();
      };
    });
    inject(DestroyRef).onDestroy(() => this.cleanup?.());
  }

  protected words(text: string): string[] {
    return text.split(' ');
  }

  protected padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
