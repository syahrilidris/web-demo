import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Bottom-centre notice. Renders nothing when `message` is empty. */
@Component({
  selector: 'app-toast',
  template: `
    @if (message) {
      <div class="fixed bottom-6 left-1/2 z-[70] flex w-[min(420px,calc(100%-2rem))] -translate-x-1/2 items-center gap-3 rounded-xl bg-brand-900 px-4 py-3 text-sm text-white shadow-theme-float" role="status">
        <span class="flex-1">{{ message }}</span>
        <button type="button" class="shrink-0 font-semibold text-accent-500" (click)="dismissed.emit()">Close</button>
      </div>
    }
  `,
})
export class ToastComponent {
  @Input() message = '';
  @Output() dismissed = new EventEmitter<void>();
}
