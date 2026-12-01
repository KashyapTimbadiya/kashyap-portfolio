// Contact block that closes every tab, with a door to the next one.
import { gsap } from 'gsap';
import { profile, tabs, tabOrder } from '../data/profile';
import { env, $, $$, closestFrom } from '../core/env';
import { scrollToTarget } from '../core/scroll';
import { hashFor } from '../core/routes';
import type { Scope } from '../core/scope';
import type { ViewId } from '../types';
import { play, playStep } from '../audio/sound';

const letters = (word: string) => [...word].map((ch) => `<span>${ch}</span>`).join('');

export function renderFooter(view: ViewId): string {
  const next = tabs[tabOrder[(tabOrder.indexOf(view) + 1) % tabOrder.length] ?? 'home'];
  return `
    <section class="contact" data-chapter="Final cut" id="contact">
      <div class="wrap">
        <p class="eyebrow">Final cut</p>
        <h2 class="mega" aria-label="Let's roll">
          <span class="mega__line" aria-hidden="true">${letters('LET’S')}</span>
          <span class="mega__line" aria-hidden="true">${letters('ROLL.')}</span>
        </h2>
        <p class="contact__text">Need something built for the web? Tell me about it.</p>
        <div class="contact__cta">
          <a class="btn btn--solid magnetic" href="mailto:${profile.email}">Email me</a>
          <button type="button" class="btn magnetic" data-copy>Copy email</button>
          <a class="btn magnetic" href="${profile.linkedin}" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a class="btn magnetic" href="${profile.resume}" download>Full-stack résumé</a>
        </div>
        <p class="contact__status" role="status"></p>
      </div>
      <a class="next" href="${hashFor(next.id)}" style="--next:${next.color}" data-cursor="OPEN">
        <span class="next__label">Next tab</span>
        <span class="next__word">${next.label}<i aria-hidden="true">→</i></span>
      </a>
      <footer class="foot wrap">
        <p>© ${new Date().getFullYear()} ${profile.name}</p>
        <p>${profile.city} · <time data-clock></time></p>
        <button type="button" class="link" data-top>Rewind to start ↑</button>
      </footer>
    </section>`;
}

async function copyEmail(status: HTMLElement) {
  try {
    await navigator.clipboard.writeText(profile.email);
    status.textContent = `Copied ${profile.email}`;
    play('chime');
  } catch {
    status.textContent = `Copy failed. The address is ${profile.email}`;
  }
}

export function mountFooter(root: HTMLElement, scope: Scope) {
  const status = $('.contact__status', root);
  scope.on($('.contact', root), 'click', (e) => {
    if (closestFrom(e.target, '[data-top]')) scrollToTarget('#main');
    if (!closestFrom(e.target, '[data-copy]')) return;
    void copyEmail(status);
  });

  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tickClock = () => { $('[data-clock]', root).textContent = `${clock.format(new Date())} IST`; };
  tickClock();
  scope.interval(tickClock, 1000);

  if (env.reduced) return;
  gsap.from($$('.mega__line span', root), {
    yPercent: 115, rotate: () => gsap.utils.random(-30, 30), stagger: 0.06, duration: 1.1, ease: 'back.out(1.8)',
    scrollTrigger: { trigger: $('.mega', root), start: 'top 80%' },
  });
  // The letters are a little instrument: each one plays a note.
  $$('.mega__line span', root).forEach((letter, i) => {
    scope.on(letter, 'pointerenter', () => {
      playStep(i + 4, 0.12);
      gsap.fromTo(letter, { y: -34, rotate: gsap.utils.random(-22, 22), scale: 1.12 }, { y: 0, rotate: 0, scale: 1, duration: 1, ease: 'elastic.out(1, 0.35)' });
    });
  });
}
