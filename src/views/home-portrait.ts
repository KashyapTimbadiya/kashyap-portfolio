// The first screen's photo show. The face is never altered: at rest it is the original image.
// It flies in as strips, throws colour silhouettes out behind itself, and shatters on the way out.
import { gsap } from 'gsap';
import { profile } from '../data/profile';
import { env, $, $$ } from '../core/env';
import type { Scope } from '../core/scope';
import { clamp, esc } from '../core/utils';
import { play } from '../audio/sound';

const STRIPS = 11;

/** Resting place of each silhouette (percent of the photo's width), colour and how far it trails. */
const ECHOES = [
  { x: -21, y: 3, color: '#58d5ff', lag: -90, ease: 0.035 },
  { x: 21, y: 3, color: '#ff6a45', lag: 90, ease: 0.045 },
  { x: -11, y: 1.4, color: '#c8ff3d', lag: -46, ease: 0.07 },
  { x: 11, y: 1.4, color: '#b99bff', lag: 46, ease: 0.09 },
];

export function renderPortrait(): string {
  const strip = (i: number) => {
    const left = (i / STRIPS) * 100;
    // A hair of overlap stops seams showing between strips while they move.
    const right = Math.max(0, 100 - ((i + 1) / STRIPS) * 100 - 0.15);
    return `<img class="strip-piece" src="${profile.cutout}" alt="" aria-hidden="true" style="clip-path:inset(0 ${right}% 0 ${left}%)">`;
  };
  return `
    <div class="echoes" aria-hidden="true">${ECHOES.map((e) => `<i style="--echo:${e.color}"></i>`).join('')}</div>
    <figure class="person">
      <img class="person__main" src="${profile.cutout}" alt="${esc(profile.name)}" width="1024" height="1536" fetchpriority="high">
      ${Array.from({ length: STRIPS }, (_, i) => strip(i)).join('')}
    </figure>`;
}

export interface Portrait {
  /** Strips fly together and lock into the photo. */
  assemble(): void;
  /** Strips and silhouettes fly apart, leaving the space empty. */
  scatter(): void;
  /** 0..1 through the first scene: the silhouettes fan out wider. */
  spread(amount: number): void;
}

export function mountPortrait(root: HTMLElement, scope: Scope): Portrait {
  const frame = $('.cover--person', root);
  const person = $('.person', frame);
  const strips = $$('.strip-piece', person);
  const echoes = $$('.echoes i', frame);
  const pointer = { x: 0, y: 0 };
  // `burst` is 1 when the silhouettes are flung out and eases back to 0.
  const state = { burst: 0, fan: 0, presence: env.reduced ? 1 : 0 };
  const now = echoes.map(() => ({ x: 0, y: 0 }));
  let timeline: gsap.core.Timeline | null = null;

  const showPhoto = () => {
    person.classList.remove('is-split');
    gsap.set(strips, { clearProps: 'transform,opacity' });
  };
  const split = () => {
    timeline?.kill();
    person.classList.add('is-split');
  };

  function assemble() {
    if (env.reduced) return;
    split();
    gsap.to(state, { presence: 1, burst: 0, duration: 1.1, ease: 'expo.out', overwrite: true });
    timeline = gsap.timeline({ onComplete: showPhoto })
      .fromTo(strips,
        { yPercent: (i: number) => (i % 2 ? 105 : -105), xPercent: (i: number) => (i - STRIPS / 2) * 5, rotationY: 90, opacity: 0 },
        { yPercent: 0, xPercent: 0, rotationY: 0, opacity: 1, duration: 0.95, ease: 'expo.out', stagger: { each: 0.035, from: 'center' } });
  }

  function scatter() {
    if (env.reduced) return;
    split();
    gsap.to(state, { presence: 0, burst: 1, duration: 0.45, ease: 'power3.in', overwrite: true });
    timeline = gsap.timeline()
      .to(strips, {
        yPercent: (i: number) => (i % 2 ? -75 : 75), xPercent: (i: number) => (i - STRIPS / 2) * 13,
        rotationY: (i: number) => (i % 2 ? -80 : 80), opacity: 0, duration: 0.42, ease: 'power3.in', stagger: { each: 0.012, from: 'edges' },
      });
  }

  function follow() {
    if (frame.offsetParent === null || state.presence < 0.01) {
      echoes.forEach((echo) => { echo.style.opacity = '0'; });
      return;
    }
    const width = frame.clientWidth / 100;
    const breathe = Math.sin(performance.now() / 900) * 0.07;
    echoes.forEach((echo, i) => {
      const spec = ECHOES[i];
      const at = now[i];
      if (!spec || !at) return;
      const reach = (0.25 + state.presence * 0.75) * (1 + breathe + state.fan * 1.5 + state.burst * 3.2);
      at.x += (spec.x * width * reach + pointer.x * spec.lag - at.x) * spec.ease;
      at.y += (spec.y * width * reach + pointer.y * spec.lag * 0.35 - at.y) * spec.ease;
      echo.style.opacity = String(clamp(state.presence, 0, 1));
      echo.style.transform = `translate3d(${at.x}px,${at.y}px,0) rotate(${at.x * 0.012}deg)`;
    });
  }

  if (env.reduced) return { assemble, scatter, spread: () => undefined };

  person.classList.add('is-split');
  gsap.set(strips, { opacity: 0 });
  scope.tick(follow);
  scope.add(() => timeline?.kill());

  if (env.fine) {
    scope.on(window, 'pointermove', (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    });
  }
  // Click or tap: the silhouettes explode outward and spring back.
  scope.on($('.film__stage', root), 'click', (e) => {
    if (e.target instanceof Element && e.target.closest('a, button')) return;
    if (state.presence < 0.9) return;
    play('shutter');
    assemble();
    gsap.fromTo(state, { burst: 1 }, { burst: 0, duration: 1.6, ease: 'elastic.out(1, 0.45)' });
  });

  return { assemble, scatter, spread: (amount) => { state.fan = amount; } };
}
