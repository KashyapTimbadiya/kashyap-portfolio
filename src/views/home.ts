import { gsap } from 'gsap';
import { profile, tabs, manifesto } from '../data/profile';
import { experience, awards } from '../data/career';
import { env, $, $$ } from '../core/env';
import { hashFor } from '../core/routes';
import { esc } from '../core/utils';
import { renderFooter, mountFooter } from '../sections/footer';
import { playStep } from '../audio/sound';
import type { Experience, ViewId } from '../types';
import type { View } from './view';
import { renderFilm, mountFilm } from './home-film';
import { renderOdometer, mountYears } from './home-years';
import { mountYearCards } from './year-cards';

const doors: { id: ViewId; line: string }[] = [
  { id: 'web', line: 'Products and 8 live websites' },
];

function renderWho(): string {
  return `
    <section class="who" data-chapter="The person">
      <p class="who__back" data-drift="14" aria-hidden="true">KASHYAP</p>
      <div class="wrap who__grid">
        <figure class="portrait" data-cursor="HI 👋">
          <div class="portrait__frame">
            <img class="portrait__ghost portrait__ghost--a" src="${profile.cutout}" alt="" aria-hidden="true">
            <img class="portrait__ghost portrait__ghost--b" src="${profile.cutout}" alt="" aria-hidden="true">
            <img class="portrait__main" src="${profile.cutout}" alt="Portrait of ${esc(profile.name)}" width="1024" height="1536">
            <i class="portrait__scan" aria-hidden="true"></i>
          </div>
          <figcaption><b>${esc(profile.name)}</b><span>${esc(profile.city)}</span></figcaption>
        </figure>
        <div>
          <p class="eyebrow">The person behind the particles</p>
          <h2 class="manifesto">${manifesto.split(' ').map((w) => `<span class="word">${esc(w)}</span>`).join(' ')}</h2>
        </div>
      </div>
    </section>`;
}

function renderDoors(): string {
  return `
    <section class="doors" data-chapter="The work">
      <div class="wrap"><h2 class="title">See the work</h2></div>
      <ul>
        ${doors.map((door, i) => `
          <li class="door" style="--door:${tabs[door.id].color}">
            <a href="${hashFor(door.id)}" data-note="${i * 2 + 5}" data-cursor="ENTER">
              <small>0${i + 1}</small>
              <span class="door__word">${tabs[door.id].label}</span>
              <span class="door__line">${esc(door.line)}</span>
              <span class="door__band" aria-hidden="true">${`<b>${tabs[door.id].label} ✦ </b>`.repeat(8)}</span>
            </a>
          </li>`).join('')}
      </ul>
    </section>`;
}

function renderCurrent(current: Experience['current']): string {
  if (!current) return '';
  return `
    <div class="now">
      <p class="now__tag"><span class="dot"></span>Currently working on</p>
      <h4>${esc(current.name)}</h4>
      <ul>${current.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      <p class="now__links">${current.links.map((link) => {
        const outside = link.href.startsWith('https://') ? ' target="_blank" rel="noreferrer"' : '';
        return `<a class="link" href="${esc(link.href)}"${outside}>${esc(link.label)} ${outside ? '↗' : '→'}</a>`;
      }).join('')}</p>
    </div>`;
}

function renderYears(): string {
  return `
    <section class="years" id="experience" data-chapter="Experience">
      <header class="wrap head">
        <p class="eyebrow">My journey</p>
        <h2 class="title">My <em>experience</em></h2>
      </header>
      <div class="wrap years__grid">
        <div class="years__big" aria-hidden="true">${renderOdometer(experience[0]?.year ?? '')}</div>
        <ol>
          ${experience.map((e) => `
            <li class="year" data-year-value="${e.year}">
              <p class="year__stamp" aria-hidden="true">${e.year}</p>
              <p class="year__when">${esc(e.when)}</p>
              <h3>${esc(e.where)}</h3>
              <p class="year__what">${esc(e.what)}</p>
              <ul>${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
              ${renderCurrent(e.current)}
            </li>`).join('')}
        </ol>
      </div>
      <header class="wrap head head--awards">
        <p class="eyebrow">Recognition</p>
        <h2 class="title title--long">My <em>achievements</em></h2>
      </header>
      <div class="wrap awards">
        ${awards.map((a) => `<article class="award reveal"><span aria-hidden="true">🏆</span><div><h4>${esc(a.title)}</h4><p>${esc(a.note)}</p></div></article>`).join('')}
      </div>
    </section>`;
}

export const homeView: View = {
  render: () => renderFilm() + renderWho() + renderDoors() + renderYears() + renderFooter('home'),
  mount(root, scope, stage) {
    mountFilm(root, scope, stage);
    mountYears(root, scope);
    mountYearCards(root, scope);
    mountFooter(root, scope);
    $$('[data-note]', root).forEach((door) => {
      scope.on(door, 'pointerenter', () => playStep(Number(door.dataset.note), 0.1));
    });
    if (env.reduced) return;
    gsap.fromTo($$('.manifesto .word', root), { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: $('.manifesto', root), start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
    // The photo develops: a wipe from the bottom while it settles into place.
    gsap.fromTo($('.portrait__frame', root), { clipPath: 'inset(100% 0 0 0)', scale: 1.25 }, {
      clipPath: 'inset(0% 0 0 0)', scale: 1, ease: 'none',
      scrollTrigger: { trigger: $('.portrait', root), start: 'top 92%', end: 'top 25%', scrub: 0.5 },
    });
    $$('.door', root).forEach((door, i) => {
      gsap.from(door, {
        xPercent: i % 2 ? 40 : -40, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: door, start: 'top 100%', end: 'top 65%', scrub: 0.5 },
      });
    });
  },
};
