export type ViewId = 'home' | 'web';

export interface Tab {
  id: ViewId;
  label: string;
  color: string;
  title: string;
}

export interface FilmStep {
  color: string;
  word: string;
  title: string;
  line: string;
  cta?: { label: string; href: string };
}

export interface Profile {
  name: string;
  first: string;
  last: string;
  city: string;
  timeZone: string;
  email: string;
  linkedin: string;
  resume: string;
  photo: string;
  cutout: string;
  status: string;
}


export interface Project {
  id: string;
  art: 'chat' | 'nft' | 'gem';
  title: string;
  role: string;
  summary: string;
  points: string[];
  tech: string[];
  url?: string;
}

export interface Site { id: string; name: string; url: string; domain: string; tag: string }

export interface Experience {
  year: string;
  when: string;
  where: string;
  what: string;
  points: string[];
  /** Work still in progress, shown as a highlighted block under the points. */
  current?: { name: string; points: string[]; links: { label: string; href: string }[] };
}
export interface SkillGroup { group: string; items: string[] }
export interface Award { title: string; note: string }
