export interface FosTile {
  /** NEC-2020 broad field code (used as `nec_field` on the course listing). */
  code: string;
  label: string;
  programme_count: number;
  open_intake: boolean;
  /** Image path under /public; empty shows the Demo placeholder. */
  banner: string;
}

export interface FosContent {
  hero: { title: string };
  intro: { title: string; body: string; action: string };
  heading: string;
  fields: FosTile[];
}

export interface FosContentState {
  content: FosContent | null;
  error: boolean;
  loading: boolean;
}
