import { Component, HostListener, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  InstitutionGroup,
  InstitutionItem,
} from '../../models/institutions-content.model';
import { InstitutionsContentService } from '../../services/institutions-content.service';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';

@Component({
  selector: 'app-institutions',
  imports: [PageBannerComponent],
  templateUrl: './institutions.component.html',
})
export class InstitutionsComponent {
  private readonly institutions = inject(InstitutionsContentService);

  protected readonly state = toSignal(this.institutions.state(), {
    initialValue: { content: null, error: false, loading: true },
  });

  protected readonly selected = signal<{ group: InstitutionGroup; item: InstitutionItem } | null>(null);

  open(group: InstitutionGroup, item: InstitutionItem): void {
    this.selected.set({ group, item });
  }

  close(): void {
    this.selected.set(null);
  }

  padded(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  campusSummary(item: InstitutionItem): string {
    const count = item.campuses.length;
    const label = count === 1 ? 'CAMPUS' : 'CAMPUSES';
    return `${count} ${label} ON RECORD · ${item.acronym}`;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }
}
