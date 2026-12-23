export interface AboutLink {
  label: string;
  href: string;
}

export interface AboutContent {
  hero: {
    title: string;
  };
  intro: {
    eyebrow: string;
    title: string;
    body: string[];
  };
  behind: {
    title: string;
    items: Array<{ title: string; body: string }>;
  };
  stats: Array<{ value: string; label: string }>;
  vision: {
    title: string;
    quote: string;
  };
  apart: {
    eyebrow: string;
    title: string;
    items: Array<{ title: string; body: string }>;
  };
  closing: {
    title: string;
    body: string;
    supportLabel: string;
    email: string;
    action: AboutLink;
  };
}

export interface AboutContentState {
  content: AboutContent | null;
  error: boolean;
  loading: boolean;
}
