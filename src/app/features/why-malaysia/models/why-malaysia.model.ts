export interface Reason {
  id: string;
  tag: string;
  title: string;
  body: string;
  highlights: string[];
  image: string;
  alt: string;
}

export interface WhyMalaysiaContent {
  hero: { title: string };
  intro: { title: string; body: string };
  reasons: Reason[];
  closing: { title: string; body: string; action: { label: string; href: string } };
}

export interface StudentStory {
  name: string;
  country: string;
  institution: string;
  /** Empty until a real photo is added; the card then shows initials. */
  thumbnail: string;
  /** Empty until the video link is added. */
  video_url: string;
}

export interface StudentStoriesContent {
  hero: { title: string };
  intro: { title: string; body: string };
  stories: StudentStory[];
}

export interface ContentState<T> {
  content: T | null;
  error: boolean;
  loading: boolean;
}
