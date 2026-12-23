import { InjectionToken } from '@angular/core';

/** Where the catalogue pages link to, so the same pages work on the public site and in the dashboard. */
export interface CatalogPaths {
  home: string;
  /** Field-of-study tiles. */
  fields: string;
  listing: string;
  /** A course page is `${course}/<slug>`. */
  course: string;
}

export const CATALOG_PATHS = new InjectionToken<CatalogPaths>('CATALOG_PATHS', {
  providedIn: 'root',
  factory: () => ({ home: '/', fields: '/courses', listing: '/courses/listing', course: '/courses' }),
});
