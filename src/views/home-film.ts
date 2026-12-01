// The opening film. Scene 1 is the photo show; scene 2 is the cloud of particles forming the web symbol.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { film, profile, tabs } from '../data/profile';
import { env, $, $$, closestFrom } from '../core/env';
import { hashFor } from '../core/routes';
import type { Scope } from '../core/scope';
import type { Particles } from '../hero/particles';
import { clamp, esc } from '../core/utils';
import { play } from '../audio/sound';
import { renderPortrait, mountPortrait } from './home-portrait';

const letters = (word: string) => [...word].map((ch) => `<b>${ch}</b>`).join('');

const badge = (icon: string, text: string, tint: string, slot: string) =>
  `<a class="badge badge--${slot}" href="${hashFor('web')}" style="--tint:${tint}"><i aria-hidden="true">${icon}</i>${text}</a>`;

export function renderFilm(): string {
  const scenes = film.map((step, i) => {
    const heading = i === 0
      ? `<h1 class="scene__name"><span>${profile.first}</span><span class="outline">${profile.last}</span></h1>`
      : `<h2 class="scene__title">${esc(step.title)}</h2>`;
    return `
      <div class="scene${i === 0 ? ' is-active' : ''}" data-scene="${i}">
        <p class="eyebrow"><span class="dot"></span>${i === 0 ? `${profile.status} · ${profile.city}` : 'Web development'}</p>
        ${heading}
        <p class="scene__line">${esc(step.line)}</p>
        ${step.cta ? `<a class="btn btn--solid magnetic" href="${step.cta.href}">${step.cta.label} →</a>` : ''}
      </div>`;
  }).join('');
  const [opening, ...rest] = film;

  return `
    <section class="film" data-chapter="Cold open" style="--steps:${film.length + LAST_SCENE_HOLD}">
      <div class="film__stage" data-craft="0">
        <div class="film__words" aria-hidden="true">${rest.map((s) => `<span>${s.word}</span>`).join('')}</div>
        <div class="show">
          <div class="show__layer show__layer--back" aria-hidden="true">
            <p class="show__word">${letters(opening?.word ?? '')}</p>
            <div class="cover"><div class="halo"></div><div class="rings"><i></i><i></i><i></i></div></div>
          </div>
          <div class="show__layer show__layer--person"><div class="cover cover--person">${renderPortrait()}</div></div>
          <div class="show__layer show__layer--front">
            <div class="cover badges">
              ${badge('&lt;/&gt;', 'Web developer', tabs.web.color, 'a')}
              ${badge('✦', 'React · Next.js', '#58d5ff', 'b')}
              ${badge('{ }', 'Full-stack range', '#ff6a45', 'c')}
            </div>
          </div>
          <div class="show__shade" aria-hidden="true"></div>
        </div>
        <div class="film__scenes">${scenes}</div>
        <ol class="film__dots" aria-hidden="true">${film.map((_, i) => `<li class="${i === 0 ? 'is-active' : ''}"></li>`).join('')}</ol>
        <p class="film__hint" aria-hidden="true">Scroll to play ↓</p>
      </div>
    </section>`;
}

/** Extra scroll, counted in scenes, so the last scene holds before the film fades out. */
const LAST_SCENE_HOLD = 0.75;

const glyphAnchor = { wide: { x: 0.45, y: 0, scale: 1.08 }, narrow: { x: 0, y: 0.42, scale: 0.66 } };
/** Time for the photo to clear the stage before a symbol forms in the same place. */
const HANDOVER_MS = 430;

/** The first reveal waits until the visitor is past the intro screen. */
function whenEntered(scope: Scope, run: () => void) {
  if (!document.querySelector('.intro:not(.is-leaving)')) {
    run();
    return;
  }
  document.addEventListener('kt:enter', run, { once: true });
  scope.add(() => document.removeEventListener('kt:enter', run));
}

function revealShow(stageEl: HTMLElement) {
  gsap.timeline()
    .from($$('.show__word b', stageEl), { yPercent: 105, rotateX: -80, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'back.out(1.6)' }, 0.1)
    .from($('.halo', stageEl), { scale: 0.3, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.2)
    .from($$('.badge', stageEl), { scale: 0, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 0.85)
    .from(Array.from($('.scene.is-active', stageEl).children), { y: 36, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.4);
}

/** Back, photo and badges move by different amounts, which reads as depth. */
function mountParallax(stageEl: HTMLElement, scope: Scope) {
  if (env.reduced || !env.fine) return;
  const layers: [string, number][] = [['.show__layer--back', -30], ['.show__layer--person', 10], ['.show__layer--front', 28]];
  const movers = layers.map(([selector, depth]) => {
    const el = $(selector, stageEl);
    return { depth, x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }) };
  });
  scope.on(window, 'pointermove', (e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    movers.forEach((m) => {
      m.x(nx * m.depth);
      m.y(ny * m.depth * 0.5);
    });
  });
}

export function mountFilm(root: HTMLElement, scope: Scope, stage: Particles) {
  const section = $('.film', root);
  const stageEl = $('.film__stage', section);
  const scenes = $$('.scene', section);
  const words = $$('.film__words span', section);
  const dots = $$('.film__dots li', section);
  const show = $('.show', section);
  const portrait = mountPortrait(section, scope);
  let active = -1;
  let entered = false;
  let handover = 0;
  let handingOver = false;
  /** 0 while the film is on screen, 1 once it has scrolled away. */
  let endFade = 0;
  let heading: SplitText | null = null;
  scope.add(() => window.clearTimeout(handover));

  /** The one place that decides whether the cloud shows, so update order can't leave it stuck. */
  const paintCloud = () => stage.setOpacity(active <= 0 || handingOver ? 0 : 1 - endFade);
  /** Past the film, the page keeps the home colour whichever scene was passed last. */
  const paintAccent = () => {
    const color = endFade >= 1 ? tabs.home.color : film[Math.max(0, active)]?.color;
    if (color) document.documentElement.style.setProperty('--accent', color);
  };

  /** Swap between the photo show (scene 0) and the particle scenes. */
  function setCast(index: number, wasIndex: number) {
    window.clearTimeout(handover);
    handingOver = false;
    show.inert = !env.reduced && index !== 0;
    if (index === 0) {
      paintCloud();
      if (wasIndex > 0 && entered) portrait.assemble();
      return;
    }
    if (!film[index]) return;
    stage.setAnchor(glyphAnchor.wide, glyphAnchor.narrow);
    portrait.scatter();
    handingOver = true;
    paintCloud();
    handover = window.setTimeout(() => {
      handingOver = false;
      paintCloud();
      stage.burst();
    }, HANDOVER_MS);
  }

  function showScene(index: number) {
    if (index === active) return;
    const previous = active;
    active = index;
    if (!film[index]) return;
    paintAccent();
    stageEl.dataset.craft = String(index);
    [scenes, dots].forEach((list) => list.forEach((el, i) => el.classList.toggle('is-active', i === index)));
    words.forEach((el, i) => el.classList.toggle('is-active', i === index - 1));
    scenes.forEach((el, i) => { el.inert = !env.reduced && i !== index; });
    if (env.reduced) return;
    setCast(index, previous);
    if (previous === -1) return;
    play('section');
    // Restore the previous heading first, so a quick reversal never splits split text.
    heading?.revert();
    const title = $('.scene__title, .scene__name', scenes[index]);
    const split = new SplitText(title.children.length ? Array.from(title.children) : title, { type: 'words,chars' });
    heading = split;
    gsap.from(split.chars, {
      yPercent: 120, rotateX: -90, opacity: 0, duration: 0.8, stagger: 0.022, ease: 'back.out(1.6)',
      onComplete: () => split.revert(),
    });
    const word = words[index - 1];
    if (word) gsap.fromTo(word, { scale: 1.7, opacity: 0, skewX: -20 }, { scale: 1, opacity: 1, skewX: 0, duration: 0.9, ease: 'expo.out', clearProps: 'opacity,transform' });
  }

  stage.setOpacity(0);
  showScene(0);

  // Fade the cloud away as the film ends, and give the rest of the page its own colour back.
  const followEnd = (self: ScrollTrigger) => {
    endFade = self.progress;
    paintCloud();
    paintAccent();
  };
  ScrollTrigger.create({
    trigger: section, start: 'bottom 135%', end: 'bottom 95%', scrub: true,
    onUpdate: followEnd,
    onRefresh: followEnd,
  });

  if (env.reduced) return;

  ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => {
      const at = self.progress * (film.length + LAST_SCENE_HOLD);
      const index = clamp(Math.floor(at), 0, film.length - 1);
      showScene(index);
      // Stops at 1 during the final hold, so the giant word does not jump back.
      const local = clamp(at - index, 0, 1);
      portrait.spread(active === 0 ? local : 0);
      // The huge word slides sideways as you scroll through its scene.
      $('.film__words', section).style.transform = `translate3d(${(0.5 - local) * 14}vw,0,0)`;
      $('.film__hint', section).style.opacity = self.progress > 0.04 ? '0' : '1';
    },
  });

  whenEntered(scope, () => {
    entered = true;
    if (active !== 0) return;
    portrait.assemble();
    revealShow(stageEl);
  });
  mountParallax(stageEl, scope);

  scope.on(stageEl, 'click', (e) => {
    if (active === 0 || closestFrom(e.target, 'a, button')) return;
    stage.burst();
    play('shutter');
  });
}
