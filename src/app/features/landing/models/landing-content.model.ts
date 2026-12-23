export interface LandingLink {
  label: string;
  href: string;
  /** Header dropdown entries. */
  children?: LandingLink[];
}

export interface LandingOption {
  value: string;
  label: string;
}

export interface LandingFilter {
  id: string;
  label: string;
  placeholder: string;
  options: LandingOption[];
}

export interface LandingImage {
  src: string;
  alt: string;
}

export interface LandingStep {
  title: string;
  body?: string;
}

export interface LandingStatus {
  label: string;
  value: string;
}

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface LandingAudience {
  id: string;
  title: string;
  body: string;
  action: LandingLink;
}

export interface LandingFooterColumn {
  title: string;
  links: LandingLink[];
}

export interface LandingCapability {
  title: string;
  body: string;
}

export interface LandingContent {
  brand: {
    name: string;
    partner: string;
  };
  navigation: LandingLink[];
  signIn: LandingLink;
  register: LandingLink;
  hero: {
    title: string;
    subtitle: string;
    primaryAction: LandingLink;
    secondaryAction: LandingLink;
    image: LandingImage;
    /** Optional rotating backgrounds; falls back to `image`. */
    images?: LandingImage[];
    search: {
      title: string;
      queryLabel: string;
      queryPlaceholder: string;
      submitLabel: string;
      resultLead: string;
      filters: LandingFilter[];
    };
  };
  profile: {
    id: string;
    title: string;
    lead: string;
    body: string;
    primaryAction: LandingLink;
    secondaryAction: LandingLink;
    image: LandingImage;
    capabilities: LandingCapability[];
  };
  benefits: {
    title: string;
    items: { title: string; body: string }[];
  };
  campus: {
    title: string;
    action: LandingLink;
    image: LandingImage;
  };
  apply: {
    id: string;
    title: string;
    note: string;
    steps: LandingStep[];
    status: LandingStatus[];
  };
  audiences: {
    students: LandingAudience;
    institutions: LandingAudience;
  };
  offer: {
    title: string;
    body: string;
    stores: LandingLink[];
    image: LandingImage;
  };
  faq: {
    title: string;
    items: LandingFaqItem[];
  };
  closing: {
    title: string;
    body: string;
    supportLabel: string;
    supportDetail: string;
    action: LandingLink;
  };
  footer: {
    id: string;
    summary: string;
    social: { network: 'facebook' | 'x' | 'youtube'; label: string; href: string }[];
    notice: string;
    columns: LandingFooterColumn[];
    legal: string;
    legalLinks?: LandingLink[];
  };
}

export interface LandingContentState {
  content: LandingContent | null;
  error: boolean;
  loading: boolean;
}
