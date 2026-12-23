/** A paragraph (plain string), a bold sub-heading, or a list. */
export type LegalBlock =
  | string
  | { sub: string }
  | { letters: LegalItem[] }
  | { romans: LegalItem[] }
  | { bullets: LegalItem[] };

/** A list entry: plain text, or text with a bold lead-in and nested blocks. */
export type LegalItem = string | { strong?: string; text?: string; blocks?: LegalBlock[] };

export interface LegalDocument {
  title: string;
  sections: { heading: string; blocks: LegalBlock[] }[];
}

export interface LegalDocumentState {
  content: LegalDocument | null;
  error: boolean;
  loading: boolean;
}
