import { Component, Input } from '@angular/core';

const PATHS = {
  dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  process: 'M9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 3h6v4H9zM8.5 14l2.5 2.5 4.5-4.5',
  download: 'M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 17v3h16v-3',
  calendar: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
  message: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  key: 'M14 4a6 6 0 0 1 0 12 6 6 0 0 1-2-.4L10.5 17H8.5v2H6.5v2H3v-3.5l5.4-5.4A6 6 0 0 1 14 4zM15.5 8.5h.01',
  applications: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  customers: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2.5 21a6.5 6.5 0 0 1 13 0M16 4a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 6.5',
  products: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5 12 12l8-4.5M12 12v9',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  eye: 'M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  eyeOff: 'M3 3l18 18M10.600 5.600c.5-.1.9-.1 1.4-.1 6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6.500 7.200A16.500 16.500 0 0 0 2.500 12S6 18.500 12 18.500c1.500 0 2.800-.4 4-1M9.900 9.900a3 3 0 0 0 4.200 4.200',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M5 12.500 10 17l9-10',
  close: 'M6 6l12 12M18 6 6 18',
  send: 'M21 3 10 14M21 3l-7 18-4-7-7-4z',
  info: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v5M12 8h.01',
  file: 'M7 3h7l5 5v13H7zM14 3v5h5',
  chevronDown: 'm6 9 6 6 6-6',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7v5l3 2',
  heart: 'M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.600-7 10-7 10z',
  wallet: 'M4 7a2 2 0 0 1 2-2h12v4M4 7v10a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2zM16 14h.01',
  idcard: 'M3 6h18v12H3zM7 10.500h4M7 14h3M15 10h2M14 14h3',
  userCheck: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2.500 21a6.500 6.500 0 0 1 13 0M16 11l2 2 4-4',
  user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  graduation: 'm2 9 10-5 10 5-10 5zM6 11v5c0 1.500 2.700 3 6 3s6-1.500 6-3v-5M22 9v6',
  language: 'M4 5h9M8.500 3v2M6 5c.5 3 3 6 6.500 8M12 5c-.5 3-3 6-7.500 8M13 21l4-10 4 10M14.500 18h5',
  shield: 'M12 3 4.500 6v5.500c0 4.500 3 8 7.500 9.500 4.500-1.500 7.500-5 7.500-9.500V6zM9 12l2.500 2.500L15.500 10',
  phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  cash: 'M3 7h18v10H3zM12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM6.500 12h.01M17.500 12h.01',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  pin: 'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11zM12 7.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',
  mail: 'M3 6h18v12H3zM3 7l9 6.500L21 7',
  upload: 'M12 16V4m0 0-4.500 4.500M12 4l4.500 4.500M4 17v3h16v-3',
  cart: 'M3 4h2l2.500 11h10L20 8H6.500M9 20h.01M17 20h.01',
  layers: 'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5',
  refresh: 'M20 12a8 8 0 1 1-2.500-5.800M20 4v5h-5',
  minus: 'M5 12h14',
} as const;

export type IconName = keyof typeof PATHS;

/** Line icon that takes the current text colour; size it with `class`. */
@Component({
  selector: 'ao-icon',
  host: { class: 'inline-flex shrink-0 size-5', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="size-full">
      <path [attr.d]="path" />
    </svg>
  `,
})
export class IconComponent {
  @Input({ required: true }) name!: IconName;

  get path(): string {
    return PATHS[this.name];
  }
}
