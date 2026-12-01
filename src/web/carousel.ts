// The live websites on a 3D ring: scroll or drag to spin it.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from 'gsap';
import { sites } from '../data/work';
import { env, $, $$, closestFrom } from '../core/env';
import type { Scope } from '../core/scope';
import { clamp, esc } from '../core/utils';
import { frontIndex, ringRadius } from './ring-math';
import { playStep } from '../audio/sound';

const STEP = 360 / sites.length;

export function renderCarousel(): string {
  return `
    <section class="ring" data-chapter="Live websites">
      <div class="ring__stage">
        <header class="wrap ring__head">
          <p class="eyebrow">Live in production</p>
          <h2 class="title">Figma in. <em>Pixel-perfect out.</em></h2>
        </header>
        <div class="ring__viewport" data-cursor="DRAG">
          <ul class="ring__spin">
            ${sites.map((s, i) => `
              <li class="site" style="--i:${i}">
                <a href="${esc(s.url)}" target="_blank" rel="noreferrer" draggable="false">
                  <span class="site__bar" aria-hidden="true"><i></i><i></i><i></i><b>${esc(s.domain)}</b></span>
                  <span class="site__shot"><img src="/work/${esc(s.id)}.jpg" alt="${esc(s.name)} homepage" width="1440" height="900" draggable="false"></span>
                  <span class="site__meta"><strong>${esc(s.name)}</strong><span>${esc(s.tag)}</span></span>
                </a>
              </li>`).join('')}
          </ul>
        </div>
        <div class="ring__nav">
          <button type="button" class="btn btn--small" data-ring="-1" aria-label="Previous website">←</button>
          <p aria-live="polite"><b data-ring-name>${esc(sites[0]?.name ?? '')}</b> <span data-ring-count>01 / 0${sites.length}</span></p>
          <button type="button" class="btn btn--small" data-ring="1" aria-label="Next website">→</button>
        </div>
      </div>
    </section>`;
}

export function mountCarousel(root: HTMLElement, scope: Scope) {
  // In calm mode CSS shows a plain grid and none of this runs.
  if (env.reduced) return;
  const section = $('.ring', root);
  const spin = $('.ring__spin', section);
  const viewport = $('.ring__viewport', section);
  const cards = $$('.site', section);
  const liquid = document.querySelector<SVGFEDisplacementMapElement>('#liquid-map');
  let front = 0;
  let scrollAngle = 0;
  let dragAngle = 0;
  let shown = 0;
  let radius = 0;

  const measure = () => {
    radius = ringRadius(cards[0]?.offsetWidth ?? 480, sites.length);
    cards.forEach((card, i) => { card.style.transform = `rotateY(${i * STEP}deg) translateZ(${radius}px)`; });
  };
  measure();
  scope.onResize(viewport, measure);

  function setFront(index: number) {
    if (index === front) return;
    front = index;
    $('[data-ring-name]', section).textContent = sites[index]?.name ?? '';
    $('[data-ring-count]', section).textContent = `0${index + 1} / 0${sites.length}`;
    playStep(index + 5, 0.06);
  }

  scope.tick(() => {
    const goal = scrollAngle + dragAngle;
    const previous = shown;
    shown += (goal - shown) * 0.09;
    const wobble = clamp((shown - previous) * 2.2, -9, 9);
    spin.style.transform = `translateZ(${-radius}px) rotateY(${-shown}deg) skewY(${wobble * 0.25}deg)`;
    cards.forEach((card, i) => {
      const away = Math.abs((((i * STEP - shown) % 360) + 540) % 360 - 180);
      card.style.setProperty('--near', String(clamp(1 - away / 120, 0.12, 1)));
      card.classList.toggle('is-front', away < STEP / 2);
    });
    setFront(frontIndex(shown, sites.length));
  });

  const trigger = ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => { scrollAngle = self.progress * STEP * (sites.length - 1); },
  });

  /** Turn the shortest way round until card `index` faces the visitor. */
  const turnTo = (index: number) => {
    const current = scrollAngle + dragAngle;
    const delta = ((((index * STEP - current) % 360) + 540) % 360) - 180;
    dragAngle += delta;
  };

  let dragger: number | null = null;
  let startX = 0;
  let startAngle = 0;
  let moved = 0;
  const endDrag = () => {
    if (dragger === null) return;
    dragger = null;
    if (moved > 6) turnTo(frontIndex(scrollAngle + dragAngle, sites.length));
  };
  scope.on(viewport, 'pointerdown', (e) => {
    if (dragger !== null || e.button !== 0) return;
    dragger = e.pointerId;
    startX = e.clientX;
    startAngle = dragAngle;
    moved = 0;
  });
  scope.on(window, 'pointermove', (e) => {
    if (e.pointerId !== dragger) return;
    // The button was released somewhere we couldn't hear it.
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      endDrag();
      return;
    }
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    dragAngle = startAngle - (e.clientX - startX) * 0.22;
  });
  scope.on(window, 'pointerup', (e) => { if (e.pointerId === dragger) endDrag(); });
  scope.on(window, 'pointercancel', (e) => { if (e.pointerId === dragger) endDrag(); });

  scope.on(viewport, 'click', (e) => {
    const card = closestFrom(e.target, '.site');
    if (!card) return;
    // A drag, or a click on a side card, turns the ring instead of opening the site.
    if (moved > 6) e.preventDefault();
    else if (!card.classList.contains('is-front')) {
      e.preventDefault();
      turnTo(cards.indexOf(card));
    }
  }, { capture: true });

  scope.on(viewport, 'focusin', (e) => {
    const card = closestFrom(e.target, '.site');
    // Mouse presses also focus links; only keyboard focus should move anything.
    if (!card || !(e.target instanceof Element) || !e.target.matches(':focus-visible')) return;
    viewport.scrollLeft = 0;
    if (!trigger.isActive) {
      window.scrollTo(0, trigger.start + 2);
    }
    // Focusing can scroll the page; measure the turn only once that has settled.
    scope.timeout(() => {
      ScrollTrigger.update();
      turnTo(cards.indexOf(card));
    }, 260);
  });

  scope.on(section, 'click', (e) => {
    const step = Number(closestFrom(e.target, '[data-ring]')?.dataset.ring ?? 0);
    if (step) turnTo((front + step + sites.length) % sites.length);
  });

  // Liquid ripple on the card under the cursor.
  if (liquid && env.fine) {
    cards.forEach((card) => {
      scope.on(card, 'pointerenter', () => {
        card.classList.add('is-liquid');
        gsap.fromTo(liquid, { attr: { scale: 46 } }, { attr: { scale: 0 }, duration: 1.1, ease: 'power2.out', overwrite: true, onComplete: () => card.classList.remove('is-liquid') });
      });
      scope.on(card, 'pointerleave', () => card.classList.remove('is-liquid'));
    });
  }
}
