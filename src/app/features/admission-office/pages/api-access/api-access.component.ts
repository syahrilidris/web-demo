import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { LoadState } from '../../services/admission.store';
import { RevealDirective } from '../../motion/motion.directives';
import { IconComponent } from '../../components/icon.component';
import { DataStateComponent, PageHeaderComponent, SearchFieldComponent } from '../../components/page-parts';

interface Endpoint {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  title: string;
  description: string;
  request: string;
  response: string;
}

interface ApiDocs {
  consumer_key: string;
  consumer_secret: string;
  groups: { name: string; endpoints: Endpoint[] }[];
}

@Component({
  selector: 'app-api-access',
  imports: [ToastComponent, RevealDirective, IconComponent, PageHeaderComponent, SearchFieldComponent, DataStateComponent],
  templateUrl: './api-access.component.html',
})
export class ApiAccessComponent {
  private readonly http = inject(HttpClient);

  readonly responseShape = '{ "status": <http>, "message": "...", "data": ... }';

  readonly state = signal<LoadState>('idle');
  readonly docs = signal<ApiDocs | null>(null);
  readonly query = signal('');
  readonly selectedId = signal('');
  readonly closedGroups = signal<ReadonlySet<string>>(new Set());
  readonly revealed = signal<ReadonlySet<string>>(new Set());
  readonly toast = signal('');

  readonly credentials = computed(() => {
    const docs = this.docs();
    return docs
      ? [
          { label: 'Consumer key', value: docs.consumer_key },
          { label: 'Consumer secret', value: docs.consumer_secret },
        ]
      : [];
  });

  readonly groups = computed(() => {
    const query = this.query().trim().toLowerCase();
    return (this.docs()?.groups ?? [])
      .map((group) => ({
        ...group,
        endpoints: group.endpoints.filter((e) => !query || `${e.title} ${e.path}`.toLowerCase().includes(query)),
      }))
      .filter((group) => group.endpoints.length > 0);
  });

  /** `undefined` shows the overview. */
  readonly endpoint = computed(() =>
    this.docs()
      ?.groups.flatMap((g) => g.endpoints)
      .find((e) => e.id === this.selectedId()),
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.http.get<ApiDocs>('content/institute/api-docs.json').subscribe({
      next: (docs) => {
        this.docs.set(docs);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  mask(value: string): string {
    return `${value.slice(0, 4)}••••••••${value.slice(-4)}`;
  }

  toggle(set: typeof this.revealed, key: string): void {
    set.update((current) => {
      const next = new Set(current);
      if (!next.delete(key)) {
        next.add(key);
      }
      return next;
    });
  }

  copy(value: string, label: string): void {
    navigator.clipboard.writeText(value).then(
      () => this.toast.set(`${label} copied.`),
      () => this.toast.set('Copy failed. Reveal the value and copy it by hand.'),
    );
  }

  downloadCollection(): void {
    const collection = {
      info: { name: 'Demo IHE Partner API', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
      item: (this.docs()?.groups ?? []).map((group) => ({
        name: group.name,
        item: group.endpoints.map((e) => ({
          name: e.title,
          request: {
            method: e.method,
            url: `{{baseUrl}}${e.path}`,
            header: [{ key: 'Authorization', value: 'Bearer {{token}}' }],
            ...(e.request ? { body: { mode: 'raw', raw: e.request } } : {}),
          },
        })),
      })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(collection, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'demo-ihe-partner-api.postman_collection.json';
    link.click();
    URL.revokeObjectURL(url);
  }
}
