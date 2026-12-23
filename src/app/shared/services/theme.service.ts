import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })

export class ThemeService {
  private themeSubject = new BehaviorSubject<Theme>('light');
  theme$ = this.themeSubject.asObservable();

  constructor() {
    const savedTheme = (localStorage.getItem('theme') as Theme) || 'light';
    this.setTheme(savedTheme);
  }

  toggleTheme() {
    this.wipeTo(this.themeSubject.value === 'light' ? 'dark' : 'light');
  }

  /** Either direction: the new theme slides in diagonally from the bottom-left corner up to the top-right. */
  private wipeTo(theme: Theme) {
    const doc = document as Document & { startViewTransition?: (update: () => void) => { ready: Promise<void> } };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reduced) {
      this.setTheme(theme);
      return;
    }
    const reach = window.innerWidth + window.innerHeight;
    // The update runs on the next rendered frame; if the page is not rendering (background tab), apply it anyway.
    let applied = false;
    const apply = () => {
      if (!applied) {
        applied = true;
        this.setTheme(theme);
      }
    };
    setTimeout(apply, 600);
    doc.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            'polygon(0px 100%, 0px 100%, 0px 100%)',
            `polygon(0px 100%, 0px calc(100% - ${reach}px), ${reach}px 100%)`,
          ],
        },
        { duration: 800, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }

  setTheme(theme: Theme) {
    this.themeSubject.next(theme);
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark:bg-gray-900');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark:bg-gray-900');
    }
  }
}