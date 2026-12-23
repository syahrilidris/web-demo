import { Component, Input, inject } from '@angular/core';
import { WishlistService } from '../../services/wishlist.service';

/** Heart toggle for saving a course. */
@Component({
  selector: 'app-wishlist-button',
  template: `
    <button
      type="button"
      class="flex h-full w-full items-center justify-center rounded-[inherit] transition hover:text-brand-500"
      [class.text-brand-500]="wishlist.has(sku)"
      [class.text-gray-500]="!wishlist.has(sku)"
      [attr.aria-pressed]="wishlist.has(sku)"
      [attr.aria-label]="(wishlist.has(sku) ? 'Remove from saved courses: ' : 'Save course: ') + name"
      (click)="wishlist.toggle(sku)"
    >
      <svg viewBox="0 0 24 24" class="h-5 w-5" [attr.fill]="wishlist.has(sku) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M12 20C5 15.500 3 12 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 6.500-9 11z" stroke-linejoin="round" />
      </svg>
    </button>
  `,
})
export class WishlistButtonComponent {
  @Input({ required: true }) sku = '';
  @Input() name = '';

  protected readonly wishlist = inject(WishlistService);
}
