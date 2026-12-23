import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'demo.wishlist';

/** Saved courses, kept in the browser until the wishlist API exists. */
@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly skus = signal<string[]>(this.load());
  readonly list = this.skus.asReadonly();

  has(sku: string): boolean {
    return this.skus().includes(sku);
  }

  toggle(sku: string): void {
    this.skus.update((list) => (list.includes(sku) ? list.filter((s) => s !== sku) : [...list, sku]));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.skus()));
    } catch {
      // Storage can be unavailable (private mode); the in-memory list still works.
    }
  }

  private load(): string[] {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }
}
