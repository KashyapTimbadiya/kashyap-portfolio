// Pure route parsing, kept apart from the DOM so it can be unit tested.
import type { ViewId } from '../types';

const VIEWS: readonly ViewId[] = ['home', 'web'];

const firstPart = (path: string): string => path.replace(/^[#/]+/, '').split(/[/?#]/)[0] ?? '';

export function viewFromPath(path: string): ViewId {
  const name = firstPart(path);
  return VIEWS.find((v) => v === name) ?? 'home';
}

/** Parts of a page the navbar can jump to. */
export type SectionId = 'experience' | 'contact';
const SECTIONS: readonly SectionId[] = ['experience', 'contact'];

/** `/experience` and `/contact` open the home tab at that section. */
export function sectionFromPath(path: string): SectionId | null {
  const name = firstPart(path);
  return SECTIONS.find((s) => s === name) ?? null;
}

export const pathFor = (view: ViewId): string => (view === 'home' ? '/' : `/${view}`);

const ROUTES: readonly string[] = [...VIEWS.map(pathFor), ...SECTIONS.map((s) => `/${s}`)];

const trimSlash = (path: string): string => (path.length > 1 ? path.replace(/\/$/, '') : path);

/** True for the site's own pages, not for files such as the résumé. */
export const isRoutePath = (path: string): boolean => ROUTES.includes(trimSlash(path));

/** Links shared as `#/web` still work. Other hashes, such as `#main`, are not routes. */
export function pathFromLegacyHash(hash: string): string | null {
  if (!hash.startsWith('#/')) return null;
  const path = `/${firstPart(hash)}`;
  return ROUTES.includes(path) ? path : '/';
}
