// Phones only: the skill pile has no room to settle on a narrow screen, so each skill group
// is a colour panel whose tags burst into place. Nothing keeps moving afterwards.
import { $$, closestFrom } from '../core/env';
import type { Scope } from '../core/scope';
import { esc } from '../core/utils';
import { skills } from '../data/career';
import { playStep } from '../audio/sound';

/** Where tag `i` flies in from. Fixed sums, so the burst looks scattered but never changes. */
const launch = (i: number) => `--i:${i};--x:${((i * 97) % 160) - 80}px;--y:${50 + ((i * 53) % 70)}px;--r:${((i * 71) % 120) - 60}deg`;

export const renderBurst = (): string => `
  <div class="burst">
    ${skills.map((group, g) => `
      <article class="burst__band" style="--g:${g}">
        <header><h3>${esc(group.group)}</h3><b aria-hidden="true">${String(group.items.length).padStart(2, '0')}</b></header>
        <ul>${group.items.map((item, i) => `<li style="${launch(i)}"><button type="button" data-skill="${i}">${esc(item)}</button></li>`).join('')}</ul>
      </article>`).join('')}
  </div>`;

export function mountBurst(root: HTMLElement, scope: Scope) {
  $$('.burst__band', root).forEach((band) => {
    scope.onVisible(band, (visible) => { if (visible) band.classList.add('is-in'); });
    scope.on(band, 'click', (e) => {
      const tag = closestFrom(e.target, '[data-skill]');
      if (!tag) return;
      playStep(Number(tag.dataset.skill) + 4, 0.1);
      tag.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.22) rotate(-6deg)' }, { transform: 'scale(0.94) rotate(3deg)' }, { transform: 'scale(1)' }],
        { duration: 520, easing: 'ease-out' },
      );
    });
  });
}
