import type { FilmStep, Profile, Tab, ViewId } from '../types';

// Everything text-based about you lives in src/data. Edit here, not in components.
export const profile: Profile = {
  name: 'Kashyap Timbadiya',
  first: 'Kashyap',
  last: 'Timbadiya',
  city: 'Ahmedabad, India',
  timeZone: 'Asia/Kolkata',
  email: 'kashyaptimbadiya2@gmail.com',
  linkedin: 'https://linkedin.com/in/kashyap-timbadiya-ab098b217',
  resume: '/resume/Kashyap_Timbadiya_Full_Stack_Resume.pdf',
  photo: '/me/kashyap.webp',
  cutout: '/me/kashyap-cutout.webp',
  status: 'Open to work',
};

export const tabs: Record<ViewId, Tab> = {
  home: { id: 'home', label: 'Home', color: '#b99bff', title: 'Kashyap Timbadiya — Web Developer' },
  web: { id: 'web', label: 'Web', color: '#c8ff3d', title: 'Web development — Kashyap Timbadiya' },
};

export const tabOrder: readonly ViewId[] = ['home', 'web'];

/** The scroll film on the home page: the photo (first scene), then the particles forming the web symbol. */
export const film: FilmStep[] = [
  { color: tabs.home.color, word: 'HELLO', title: 'Kashyap Timbadiya', line: 'Web developer. React and Next.js, with full-stack range. Scroll to watch me change shape.' },
  { color: tabs.web.color, word: 'BUILD', title: 'I build for the web', line: 'React and Next.js products and client websites, with full-stack range.', cta: { label: 'Enter Web', href: '/web' } },
];

export const manifesto =
  'I don’t stop at the mockup. I like turning a design into pixel-perfect code, wiring it to the backend it needs, and shipping it live.';
