import { gsap } from 'gsap';
import { projects } from '../data/work';
import { $$ } from '../core/env';
import { esc } from '../core/utils';
import { renderNftTiles } from './nft-art';
import type { Project } from '../types';

// Decorative illustrations built in CSS. They are not product screenshots.
const art: Record<Project['art'], () => string> = {
  chat: () => `<div class="art art--chat">
    <p class="bubble">hey, are you really you? 👀</p>
    <p class="bubble bubble--me">my voice, my face, my bot.</p>
    <p class="bubble">make me a poster?</p>
    <p class="bubble bubble--me">💎 generating…</p>
    <p class="bubble bubble--typing"><i></i><i></i><i></i></p>
  </div>`,
  nft: () => `<div class="art art--nft">${renderNftTiles()}</div>`,
  gem: () => `<div class="art art--gem"><img src="/work/axis.jpg" alt="Axis Jeweltech homepage" loading="lazy" width="1440" height="900"></div>`,
};

export function renderWork(): string {
  return `
    <section class="section" data-chapter="Product builds">
      <div class="wrap">
        <header class="head">
          <p class="eyebrow">Product builds</p>
          <h2 class="title">Shipped, <em>not mocked.</em></h2>
        </header>
        <div class="stack">
          ${projects.map((p, i) => `
            <article class="case" style="--n:${i}">
              <div class="case__info">
                <p class="case__no">${String(i + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}</p>
                <h3>${esc(p.title)}</h3>
                <p class="case__role">${esc(p.role)}</p>
                <p class="case__summary">${esc(p.summary)}</p>
                <ul class="case__points">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
                <ul class="tags">${p.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
                ${p.url ? `<a class="link" href="${esc(p.url)}" target="_blank" rel="noreferrer">Visit live site ↗</a>` : ''}
              </div>
              <div class="case__art"${p.art === 'gem' ? '' : ' aria-hidden="true"'}>${art[p.art]()}</div>
            </article>`).join('')}
        </div>
      </div>
    </section>`;
}

export function mountWork() {
  // Must match the sticky media query in work.css.
  gsap.matchMedia().add('(min-width: 768px) and (min-height: 760px)', () => {
    const cards = $$('.case');
    cards.slice(0, -1).forEach((card, i) => {
      gsap.to(card, {
        scale: 0.9, rotateX: -8, transformPerspective: 1200, filter: 'brightness(0.5)', ease: 'none',
        scrollTrigger: { trigger: cards[i + 1] ?? card, start: 'top 62%', end: 'top 14%', scrub: true },
      });
    });
  });
}
