// Pure route parsing, kept apart from the DOM so it can be unit tested.
import type { ViewId } from '../types';

const VIEWS: readonly ViewId[] = ['home', 'web'];

export function viewFromHash(hash: string): ViewId {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0] ?? '';
  return VIEWS.find((v) => v === name) ?? 'home';
}

/** Parts of a page the navbar can jump to. */
export type SectionId = 'experience' | 'contact';
const SECTIONS: readonly SectionId[] = ['experience', 'contact'];

/** `#/experience` and `#/contact` open the home tab at that section. */
export function sectionFromHash(hash: string): SectionId | null {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0] ?? '';
  return SECTIONS.find((s) => s === name) ?? null;
}

export const hashFor = (view: ViewId): string => (view === 'home' ? '#/' : `#/${view}`);
