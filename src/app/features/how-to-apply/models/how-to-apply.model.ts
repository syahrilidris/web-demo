export interface ApplyStep {
  title: string;
  subtitle: string;
  paragraphs: string[];
  highlights: string[];
  image: string;
  alt: string;
  link?: { label: string; href: string };
}

export interface HowToApplyContent {
  hero: { title: string };
  intro: { title: string; body: string };
  stats: { value: string; label: string }[];
  steps: ApplyStep[];
  closing: { title: string; body: string; action: { label: string; href: string } };
}

export interface HowToApplyState {
  content: HowToApplyContent | null;
  error: boolean;
  loading: boolean;
}
