import { NgTemplateOutlet } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { PageBannerComponent } from '@shared/components/page-banner/page-banner.component';
import { LegalBlock, LegalDocument, LegalDocumentState, LegalItem } from '../../models/legal.model';

interface TextPart {
  text: string;
  href?: string;
}

/** Web addresses and email addresses, which are shown as links. */
const LINK = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

/** One page for every policy; the route's `data.doc` picks the JSON file. */
@Component({
  selector: 'app-legal-page',
  imports: [NgTemplateOutlet, PageBannerComponent],
  templateUrl: './legal-page.component.html',
})
export class LegalPageComponent {
  private readonly doc: string = inject(ActivatedRoute).snapshot.data['doc'];

  protected readonly state = toSignal(
    inject(HttpClient)
      .get<LegalDocument>(`content/legal/${this.doc}.json`)
      .pipe(
        map((content): LegalDocumentState => ({ content, error: false, loading: false })),
        catchError(() => of<LegalDocumentState>({ content: null, error: true, loading: false })),
      ),
    { initialValue: { content: null, error: false, loading: true } as LegalDocumentState },
  );

  constructor() {
    window.scrollTo({ top: 0 });
  }

  protected paragraph(block: LegalBlock): string | null {
    return typeof block === 'string' ? block : null;
  }

  protected sub(block: LegalBlock): string | null {
    return typeof block === 'object' && 'sub' in block ? block.sub : null;
  }

  protected list(block: LegalBlock): { style: string; items: LegalItem[] } | null {
    if (typeof block !== 'object') return null;
    if ('letters' in block) return { style: 'list-[lower-alpha]', items: block.letters };
    if ('romans' in block) return { style: 'list-[lower-roman]', items: block.romans };
    if ('bullets' in block) return { style: 'list-disc', items: block.bullets };
    return null;
  }

  protected item(item: LegalItem): { strong?: string; text?: string; blocks?: LegalBlock[] } {
    return typeof item === 'string' ? { text: item } : item;
  }

  protected parts(text: string): TextPart[] {
    // split() with a capturing group puts the matched links at the odd positions
    return text.split(LINK).map((part, index) => {
      if (index % 2 === 0) return { text: part };
      if (part.startsWith('http')) return { text: part, href: part };
      return { text: part, href: part.includes('@') ? `mailto:${part}` : `https://${part}/` };
    });
  }
}
