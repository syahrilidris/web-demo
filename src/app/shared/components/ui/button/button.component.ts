import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SafeHtmlPipe } from '../../../pipe/safe-html.pipe';

type ButtonVariant = 'primary' | 'outline' | 'light' | 'link';

@Component({
  selector: 'app-button',
  imports: [CommonModule, RouterLink, SafeHtmlPipe],
  templateUrl: './button.component.html',
  styles: ``,
  host: {},
})
export class ButtonComponent {
  @Input() size: 'sm' | 'md' = 'md';
  @Input() variant: ButtonVariant = 'primary';
  @Input() disabled = false;
  @Input() className = '';
  @Input() startIcon?: string;
  @Input() endIcon?: string;
  @Input() href = '';
  @Input() label = '';
  @Input() type: 'button' | 'submit' = 'button';

  @Output() btnClick = new EventEmitter<Event>();

  get isRoute(): boolean {
    return this.href.startsWith('/') && !this.href.startsWith('//');
  }

  get isExternal(): boolean {
    return this.href.startsWith('http');
  }

  get sizeClasses(): string {
    if (this.variant === 'link') {
      return 'text-sm';
    }
    return this.size === 'sm' ? 'px-4 py-3 text-sm' : 'px-5 py-3.5 text-sm';
  }

  get variantClasses(): string {
    const variants: Record<ButtonVariant, string> = {
      primary:
        'btn-gradient-brand text-white hover:-translate-y-0.5 active:translate-y-0 disabled:translate-y-0 disabled:bg-brand-300 disabled:bg-none',
      outline:
        'bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-white/[0.03]',
      light: 'bg-white text-gray-800 shadow-theme-xs hover:bg-gray-50',
      link: 'bg-transparent text-gray-500 shadow-none hover:text-brand-500 dark:text-gray-400 dark:hover:text-brand-400',
    };
    return variants[this.variant];
  }

  get disabledClasses(): string {
    return this.disabled ? 'cursor-not-allowed opacity-50' : '';
  }

  get buttonClasses(): string {
    const radius = this.variant === 'link' ? '' : 'rounded-lg';
    const press = this.variant === 'link' ? '' : 'enabled:active:scale-[0.98]';
    return [
      'inline-flex items-center justify-center gap-2 font-medium transition',
      'focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/20',
      radius,
      press,
      this.sizeClasses,
      this.variantClasses,
      this.disabledClasses,
      this.className,
    ]
      .filter(Boolean)
      .join(' ');
  }

  onClick(event: Event) {
    if (!this.disabled) {
      this.btnClick.emit(event);
    }
  }

  onPlainClick(event: Event): void {
    // A bare hash resolves against <base href> and would leave the current page.
    if (this.href.startsWith('#')) {
      event.preventDefault();
      document.getElementById(this.href.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
