// A playable title: every letter is a key that bounces and sounds a note.
// The outer span is moved by the entrance and scroll effects; the inner one does the bounce,
// so the two never fight over the same letter.
import { gsap } from 'gsap';
import { env, $, $$, closestFrom } from '../core/env';
import type { Scope } from '../core/scope';
import { esc } from '../core/utils';
import { playStep } from '../audio/sound';

export const renderKeys = (word: string): string =>
  [...word].map((letter, i) => `<span class="key" data-key="${i}" data-cursor="PLAY" aria-hidden="true"><span class="key__face">${esc(letter)}</span></span>`).join('');

/** Returns the keys so the caller can animate them in. */
export function mountKeys(root: HTMLElement, scope: Scope): HTMLElement[] {
  const keys = $$('.key', root);

  function strike(key: HTMLElement, strength: number) {
    // Letters climb the scale from left to right.
    playStep(Number(key.dataset.key) + 4, 0.14 * strength);
    if (env.reduced) return;
    gsap.fromTo($('.key__face', key),
      { yPercent: -16 * strength, rotate: gsap.utils.random(-20, 20) * strength, scale: 1 + 0.14 * strength },
      { yPercent: 0, rotate: 0, scale: 1, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: true });
    gsap.fromTo(key, { color: 'var(--accent)' }, { color: 'var(--text)', duration: 0.8, delay: 0.15, overwrite: 'auto', clearProps: 'color' });
  }

  keys.forEach((key) => {
    // A mouse plays by passing over; a finger or a click strikes harder.
    scope.on(key, 'pointerenter', (e) => { if (e.pointerType === 'mouse') strike(key, 0.75); });
  });
  scope.on(root, 'click', (e) => {
    const key = closestFrom(e.target, '.key');
    if (key) strike(key, 1.2);
  });
  return keys;
}
