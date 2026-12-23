export interface FaqEntry {
  question: string;
  answer: string;
}

export interface FaqContent {
  hero: { title: string };
  body: string;
  email: string;
  closing: { title: string; body: string };
  items: FaqEntry[];
}

export interface FaqContentState {
  content: FaqContent | null;
  error: boolean;
  loading: boolean;
}
