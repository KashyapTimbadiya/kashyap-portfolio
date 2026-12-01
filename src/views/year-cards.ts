// Phones only: each chapter of the story is a card that pins and gets covered by the next one.
// The values set here are read only by the phone styles, so wider screens ignore them.
import { $$ } from '../core/env';
import type { Scope } from '../core/scope';
import { stickTop } from '../core/mobile-math';
import { clamp } from '../core/utils';

/** Just under the header, with each card sitting a little lower than the one before. */
const FIRST_TOP = 66;
const PEEK = 12;
/** Breathing room kept under a pinned card. */
const FOOT_SPACE = 18;

export function mountYearCards(root: HTMLElement, scope: Scope) {
  const cards = $$('.year', root);

  const cover = () => {
    const tops = cards.map((card) => card.getBoundingClientRect().top);
    cards.forEach((card, i) => {
      const next = tops[i + 1];
      if (next === undefined) return;
      const gap = next - (tops[i] ?? 0) - PEEK;
      const amount = clamp(1 - gap / Math.max(1, card.offsetHeight * 0.75), 0, 1);
      card.style.setProperty('--cover', amount.toFixed(3));
    });
  };

  const measure = () => {
    // clientHeight stays put while a phone's address bar slides, so cards don't jump.
    const viewport = document.documentElement.clientHeight;
    cards.forEach((card, i) => {
      card.style.setProperty('--stick', `${stickTop(FIRST_TOP + i * PEEK, viewport, card.offsetHeight, FOOT_SPACE)}px`);
    });
    cover();
  };

  cards.forEach((card) => scope.onResize(card, measure));
  scope.on(window, 'resize', measure);
  scope.on(window, 'scroll', cover, { passive: true });
}
