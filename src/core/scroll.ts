import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { env, $ } from './env';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function initScroll() {
  if (env.reduced) return;
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  const instance = lenis;
  gsap.ticker.add((time) => instance.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const lockScroll = (locked: boolean) => {
  document.documentElement.classList.toggle('is-locked', locked);
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
};

export function scrollToTarget(selector: string) {
  const el = $(selector);
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Nearby sections glide into view; far ones jump, so the page doesn't race past everything between. */
export function jumpToSection(selector: string) {
  const el = $(selector);
  const far = Math.abs(el.getBoundingClientRect().top) > window.innerHeight * 2.5;
  // A tab that has only just opened may be taller than Lenis last measured.
  lenis?.resize();
  if (lenis) lenis.scrollTo(el, far ? { immediate: true, force: true } : { duration: 1.2 });
  else el.scrollIntoView();
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Jump straight to the top, used when a new tab opens. */
export function jumpToTop() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

export const velocity = () => (lenis ? lenis.velocity : 0);

export function scrollDepth(): number {
  const max = ScrollTrigger.maxScroll(window);
  return max > 0 ? Math.min(1, window.scrollY / max) : 0;
}
