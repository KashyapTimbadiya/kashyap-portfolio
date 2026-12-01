// The opening of the work tab: a giant word, with the particles forming its symbol.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { env, $, closestFrom } from '../core/env';
import type { Scope } from '../core/scope';
import type { Particles } from '../hero/particles';
import { play } from '../audio/sound';
import { renderKeys, mountKeys } from './title-keys';

interface TabHeroOptions {
  eyebrow: string;
  word: string;
  line: string;
  extra?: string;
}

export function renderTabHero({ eyebrow, word, line, extra = '' }: TabHeroOptions): string {
  return `
    <section class="tabhero" data-chapter="${word}">
      <div class="wrap">
        <p class="eyebrow"><span class="dot"></span>${eyebrow}</p>
        <h1 class="tabhero__word" aria-label="${word}">${renderKeys(word)}</h1>
        <p class="tabhero__line">${line}</p>
        ${extra}
      </div>
      <p class="tabhero__band" data-drift="22" aria-hidden="true">${`${word} ✦ `.repeat(5)}</p>
    </section>`;
}

export function mountTabHero(root: HTMLElement, scope: Scope, stage: Particles) {
  const hero = $('.tabhero', root);
  stage.setAnchor({ x: 0.6, y: 0.47, scale: 0.55 }, { x: 0, y: 0.52, scale: 0.5 });
  stage.setOpacity(1);
  ScrollTrigger.create({
    trigger: hero, start: 'top top', end: 'bottom 45%', scrub: true,
    onUpdate: (self) => stage.setOpacity(1 - self.progress),
  });
  scope.on(hero, 'click', (e) => {
    // The title has its own sound, so it doesn't also burst the particles.
    if (closestFrom(e.target, 'a, button, .key')) return;
    stage.burst();
    play('shutter');
  });
  const keys = mountKeys(hero, scope);
  if (env.reduced) return;
  gsap.from(keys, {
    yPercent: 110, scaleY: 2.2, opacity: 0, transformOrigin: '50% 100%',
    duration: 1.2, stagger: 0.06, delay: 0.35, ease: 'elastic.out(1, 0.6)',
  });
  // Scrolling away pulls the word apart.
  gsap.to(keys, {
    y: (i: number) => (i % 2 ? -140 : 90), rotate: (i: number) => (i % 2 ? -16 : 14), ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
  });
}
