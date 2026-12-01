import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { env, $, $$, closestFrom } from '../core/env';
import type { Scope } from '../core/scope';

gsap.registerPlugin(SplitText);

function initCursor() {
  const cursor = $('.cursor');
  const label = $('span', cursor);
  document.documentElement.classList.add('has-cursor');
  const x = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3' });
  const y = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    x(e.clientX);
    y(e.clientY);
    cursor.classList.add('is-on');
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const labelled = closestFrom(e.target, '[data-cursor]');
    label.textContent = labelled?.dataset.cursor ?? '';
    cursor.classList.toggle('has-label', Boolean(labelled));
    cursor.classList.toggle('is-active', Boolean(closestFrom(e.target, 'a, button')));
  });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
}

/** Buttons marked .magnetic lean toward the cursor. Delegated, so it works on every tab. */
function initMagnetic() {
  let held: HTMLElement | null = null;
  const release = () => {
    if (held) gsap.to(held, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.35)' });
    held = null;
  };
  document.addEventListener('pointermove', (e) => {
    const el = closestFrom(e.target, '.magnetic');
    if (el !== held) release();
    if (!el) return;
    held = el;
    const box = el.getBoundingClientRect();
    gsap.to(el, { x: (e.clientX - box.left - box.width / 2) * 0.28, y: (e.clientY - box.top - box.height / 2) * 0.4, duration: 0.3 });
  });
}

export function initGlobalEffects() {
  if (env.reduced || !env.fine) return;
  initCursor();
  initMagnetic();
}

/** Entrance effects for whatever the current tab rendered. */
export function revealView(root: HTMLElement, _scope: Scope) {
  if (env.reduced) return;
  const items = $$('.reveal', root);
  if (items.length) {
    gsap.set(items, { y: 90, opacity: 0, rotateX: -18, transformPerspective: 900 });
    ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, rotateX: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', overwrite: true }),
    });
  }
  // Headings fly in letter by letter.
  $$('.title', root).forEach((title) => {
    const split = new SplitText(title, { type: 'words,chars' });
    gsap.from(split.chars, {
      yPercent: 130, rotate: () => gsap.utils.random(-40, 40), opacity: 0,
      duration: 1, ease: 'back.out(1.7)', stagger: 0.025,
      scrollTrigger: { trigger: title, start: 'top 88%', once: true },
    });
  });
  // Giant background words slide against the scroll direction.
  $$('[data-drift]', root).forEach((el) => {
    const distance = Number(el.dataset.drift);
    gsap.fromTo(el, { xPercent: distance }, {
      xPercent: -distance, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });
}
