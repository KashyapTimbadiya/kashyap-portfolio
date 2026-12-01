// The giant year works like an odometer: digits that stay the same never move,
// and a changing digit rolls through the numbers in between (0 → 1 → 2 → 3 → 4).
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/env';
import type { Scope } from '../core/scope';
import { playStep } from '../audio/sound';

const NUMERALS = Array.from({ length: 10 }, (_, n) => `<b>${n}</b>`).join('');

export function renderOdometer(year: string): string {
  const slots = [...year].map((digit) =>
    `<span class="odo__slot"><span class="odo__reel" data-digit="${digit}" style="--d:${Number(digit)}">${NUMERALS}</span></span>`);
  return `<div class="odo" data-year="${year}">${slots.join('')}</div>`;
}

export function mountYears(root: HTMLElement, scope: Scope) {
  const odometer = $('.odo', root);
  const reels = $$('.odo__reel', odometer);
  const items = $$('.year', root);

  /** Digits differ in width, so each slot takes the width of the number it shows. */
  const fit = (reel: HTMLElement) => {
    const numeral = reel.children[Number(reel.dataset.digit)];
    if (numeral instanceof HTMLElement && reel.parentElement) reel.parentElement.style.width = `${numeral.offsetWidth}px`;
  };

  function show(year: string) {
    if (odometer.dataset.year === year) return;
    odometer.dataset.year = year;
    reels.forEach((reel, i) => {
      const digit = year[i] ?? '0';
      // Unchanged digits are left completely alone.
      if (reel.dataset.digit === digit) return;
      reel.dataset.digit = digit;
      reel.style.setProperty('--d', digit);
      fit(reel);
      // Restart the highlight even if the previous roll hasn't finished.
      const slot = reel.parentElement;
      slot?.classList.remove('is-rolling');
      void slot?.offsetWidth;
      slot?.classList.add('is-rolling');
    });
    playStep(Number(year.slice(-1)) + 5);
  }

  // The year changes when a chapter reaches the middle of the screen, in both directions.
  items.forEach((item, i) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 55%',
      onEnter: () => show(item.dataset.yearValue ?? ''),
      onLeaveBack: () => show((items[i - 1] ?? item).dataset.yearValue ?? ''),
    });
  });

  const fitAll = () => reels.forEach(fit);
  // Fires once on start, then whenever the font loads or the screen size changes the digit size.
  scope.onResize($('b', odometer), fitAll);
  fitAll();
}
