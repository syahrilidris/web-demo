import { CATALOG_PATHS } from '@shared/tokens/catalog-paths';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { BreadcrumbsComponent, Crumb } from '@shared/components/breadcrumbs/breadcrumbs.component';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { PageIntroComponent } from '@shared/components/page-intro/page-intro.component';
import { PagerComponent } from '@shared/components/pager/pager.component';
import { CourseCardComponent } from '../../components/course-card/course-card.component';
import { Course, hasOpenIntake } from '../../models/course.model';
import { CourseCatalogService } from '../../services/course-catalog.service';

/** URL filter params, named as in Magento. */
type FilterKey = 'nec_field' | 'qualification' | 'ihe_id' | 'state';
const FILTER_KEYS: FilterKey[] = ['nec_field', 'qualification', 'ihe_id', 'state'];
const PAGE_SIZES = [8, 16, 24];

interface Chip {
  key: string;
  label: string;
  value: string;
}

@Component({
  selector: 'app-course-listing',
  imports: [
    RouterLink,
    BreadcrumbsComponent,
    PageBannerComponent,
    PageIntroComponent,
    PagerComponent,
    CourseCardComponent,
  ],
  templateUrl: './course-listing.component.html',
})
export class CourseListingComponent {
  protected readonly paths = inject(CATALOG_PATHS);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly state = toSignal(inject(CourseCatalogService).state(), {
    initialValue: { catalog: null, error: false, loading: true },
  });
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly filtersOpen = signal(false);
  protected readonly pageSizes = PAGE_SIZES;

  protected readonly query = computed(() => this.params().get('q') ?? '');
  protected readonly openOnly = computed(() => this.params().get('open_intake') === '1');
  protected readonly order = computed(() => this.params().get('order') ?? 'name');
  protected readonly pageSize = computed(() => {
    const limit = Number(this.params().get('limit'));
    return PAGE_SIZES.includes(limit) ? limit : PAGE_SIZES[0];
  });

  private readonly institutionsById = computed(
    () => new Map((this.state().catalog?.institutions ?? []).map((i) => [i.id, i])),
  );
  private readonly fieldsByCode = computed(
    () => new Map((this.state().catalog?.fields ?? []).map((f) => [f.code, f])),
  );

  /** Option lists for the filter selects. */
  protected readonly options = computed(() => {
    const catalog = this.state().catalog;
    const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort();
    const asOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));
    return [
      {
        key: 'nec_field' as FilterKey,
        label: 'Field of study',
        items: (catalog?.fields ?? [])
          .filter((f) => f.programme_count > 0)
          .map((f) => ({ value: f.code, label: f.label })),
      },
      {
        key: 'qualification' as FilterKey,
        label: 'Qualification',
        items: asOptions(unique((catalog?.courses ?? []).map((c) => c.qualification))),
      },
      {
        key: 'ihe_id' as FilterKey,
        label: 'Institution',
        items: (catalog?.institutions ?? [])
          .map((i) => ({ value: i.id, label: i.name }))
          .sort((a, b) => a.label.localeCompare(b.label)),
      },
      {
        key: 'state' as FilterKey,
        label: 'State',
        items: asOptions(unique((catalog?.institutions ?? []).map((i) => i.state))),
      },
    ];
  });

  protected readonly results = computed(() => {
    const params = this.params();
    const text = this.query().trim().toLowerCase();
    const institutions = this.institutionsById();
    const matches = (key: FilterKey, value: string) => {
      const wanted = params.getAll(key);
      return wanted.length === 0 || wanted.includes(value);
    };
    const sortKey = (c: Course) =>
      this.order() === 'institution' ? `${institutions.get(c.ihe_id)?.name} ${c.name}` : c.name;

    return (this.state().catalog?.courses ?? [])
      .filter(
        (c) =>
          matches('nec_field', c.nec_field) &&
          matches('qualification', c.qualification) &&
          matches('ihe_id', c.ihe_id) &&
          matches('state', institutions.get(c.ihe_id)?.state ?? '') &&
          (!this.openOnly() || hasOpenIntake(c)) &&
          (!text ||
            `${c.name} ${c.nec_detail} ${institutions.get(c.ihe_id)?.name}`.toLowerCase().includes(text)),
      )
      .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  });

  protected readonly page = computed(() => {
    const last = Math.max(1, Math.ceil(this.results().length / this.pageSize()));
    return Math.min(last, Math.max(1, Math.floor(Number(this.params().get('p')) || 1)));
  });

  protected readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.results().slice(start, start + this.pageSize());
  });

  protected readonly chips = computed<Chip[]>(() => {
    const params = this.params();
    const chips: Chip[] = this.options().flatMap((group) =>
      params.getAll(group.key).map((value) => ({
        key: group.key,
        value,
        label: `${group.label}: ${group.items.find((i) => i.value === value)?.label ?? value}`,
      })),
    );
    if (this.query()) {
      chips.push({ key: 'q', value: this.query(), label: `Search: ${this.query()}` });
    }
    if (this.openOnly()) {
      chips.push({ key: 'open_intake', value: '1', label: 'Open intake only' });
    }
    return chips;
  });

  /** Set when exactly one field of study is selected, for the breadcrumb. */
  protected readonly crumbs = computed<Crumb[]>(() => {
    const codes = this.params().getAll('nec_field');
    const field = codes.length === 1 ? this.fieldsByCode().get(codes[0]) : undefined;
    return [
      { label: 'Field of study', link: this.paths.fields },
      ...(field
        ? [{ label: field.label, link: this.paths.listing, queryParams: { nec_field: field.code } }]
        : []),
      { label: 'Courses' },
    ];
  });

  constructor() {
    window.scrollTo({ top: 0 });
  }

  protected institution(id: string) {
    return this.institutionsById().get(id);
  }

  protected selected(key: FilterKey): string {
    return this.params().get(key) ?? '';
  }

  protected search(event: Event, value: string): void {
    event.preventDefault();
    this.update({ q: value.trim() || null });
  }

  protected setFilter(key: FilterKey, event: Event): void {
    this.update({ [key]: (event.target as HTMLSelectElement).value || null });
  }

  protected setOpenOnly(event: Event): void {
    this.update({ open_intake: (event.target as HTMLInputElement).checked ? '1' : null });
  }

  protected setOrder(event: Event): void {
    this.update({ order: (event.target as HTMLSelectElement).value });
  }

  protected setPageSize(limit: number): void {
    this.update({ limit });
  }

  protected goToPage(p: number, list: HTMLElement): void {
    this.update({ p }, false);
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected removeChip(chip: Chip): void {
    const rest = this.params().getAll(chip.key).filter((v) => v !== chip.value);
    this.update({ [chip.key]: rest.length ? rest : null });
  }

  protected clearAll(): void {
    const cleared: Params = { q: null, open_intake: null };
    FILTER_KEYS.forEach((key) => (cleared[key] = null));
    this.update(cleared);
  }

  /** Filters live in the URL so a filtered list can be shared and survives Back. */
  private update(changes: Params, resetPage = true): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: resetPage ? { ...changes, p: null } : changes,
      queryParamsHandling: 'merge',
    });
  }
}
