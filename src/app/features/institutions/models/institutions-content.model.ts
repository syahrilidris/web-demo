export interface InstitutionCampus {
  label: string;
  subtitle: string;
  url: string;
}

export interface InstitutionItem {
  id: string;
  title: string;
  acronym: string;
  logo: string;
  alt: string;
  campuses: InstitutionCampus[];
}

export interface InstitutionGroup {
  id: string;
  title: string;
  description: string;
  icon: 'flask' | 'target' | 'wrench' | 'layers';
  institutions: InstitutionItem[];
}

export interface InstitutionsContent {
  hero: { title: string };
  intro: { title: string; body: string };
  groups: InstitutionGroup[];
}

export interface InstitutionsContentState {
  content: InstitutionsContent | null;
  error: boolean;
  loading: boolean;
}
