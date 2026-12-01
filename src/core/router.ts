// The only place that swaps tabs: leave, clean up, render, mount.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { tabs } from '../data/profile';
import type { ViewId } from '../types';
import type { Particles } from '../hero/particles';
import type { View } from '../views/view';
import { setMusicTheme } from '../audio/music';
import { play } from '../audio/sound';
import { createScope, type Scope } from './scope';
import { viewFromPath, sectionFromPath, isRoutePath, pathFromLegacyHash, type SectionId } from './routes';
import { navigate } from './navigate';
import { jumpToTop, jumpToSection, scrollToTarget, lockScroll } from './scroll';
import { store } from './state';
import { env, $, closestFrom } from './env';

interface RouterOptions {
  views: Record<ViewId, View>;
  stage: Particles;
  /** Runs after each view mounts, for effects shared by every tab. */
  afterMount: (root: HTMLElement, scope: Scope) => void;
}

export function createRouter({ views, stage, afterMount }: RouterOptions) {
  const outlet = $('#main');
  let scope: Scope | null = null;
  let current: ViewId | null = null;
  let transition: gsap.core.Timeline | null = null;
  let heading: ViewId | null = null;
  /** A section to scroll to once the tab that holds it is on screen. */
  let pending: SectionId | null = null;

  function showPending() {
    const section = pending;
    if (!section) return;
    // A shared link arrives behind the intro screen, where scrolling is locked.
    if (document.querySelector('.intro:not(.is-leaving)')) {
      document.addEventListener('kt:enter', showPending, { once: true });
      return;
    }
    pending = null;
    // Let the new tab finish laying out before measuring where the section is.
    window.setTimeout(() => {
      if (document.getElementById(section)) jumpToSection(`#${section}`);
    }, 120);
  }

  function swap(id: ViewId) {
    scope?.dispose();
    lockScroll(false);
    const next = createScope();
    scope = next;
    current = id;
    heading = null;
    const tab = tabs[id];
    document.title = tab.title;
    document.documentElement.style.setProperty('--accent', tab.color);
    document.documentElement.dataset.view = id;
    store.set({ view: id });
    setMusicTheme(id);

    const root = document.createElement('div');
    root.className = `view view--${id}`;
    root.innerHTML = views[id].render();
    outlet.replaceChildren(root);
    jumpToTop();

    // One GSAP context per view: reverting it removes every tween and ScrollTrigger.
    const context = gsap.context(() => {
      try {
        views[id].mount(root, next, stage);
        afterMount(root, next);
      } catch (error) {
        console.error(`The ${id} tab failed to start:`, error);
      }
    });
    next.add(() => context.revert());
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    showPending();
  }

  function wipeTo(id: ViewId) {
    const wipe = $('.wipe');
    $('b', wipe).textContent = tabs[id].label.toUpperCase();
    wipe.style.setProperty('--wipe', tabs[id].color);
    transition?.kill();
    play('whoosh');
    transition = gsap.timeline()
      .set(wipe, { display: 'block' })
      .fromTo('.wipe i', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.42, stagger: 0.05, ease: 'power4.in' })
      .fromTo('.wipe b', { opacity: 0, yPercent: 40, skewY: 8 }, { opacity: 1, yPercent: 0, skewY: 0, duration: 0.3, ease: 'power3.out' }, '-=0.15')
      .add(() => {
        swap(id);
        stage.burst();
        outlet.focus({ preventScroll: true });
      })
      .to('.wipe b', { opacity: 0, yPercent: -40, duration: 0.25 }, '+=0.18')
      .to('.wipe i', { scaleY: 0, transformOrigin: '50% 0%', duration: 0.5, stagger: 0.05, ease: 'power4.out' }, '<')
      .set(wipe, { display: 'none' });
  }

  function go() {
    const legacy = pathFromLegacyHash(window.location.hash);
    if (legacy) window.history.replaceState(null, '', legacy + window.location.search);
    const id = viewFromPath(window.location.pathname);
    pending = sectionFromPath(window.location.pathname);
    if (id === (heading ?? current)) {
      if (!heading) showPending();
      return;
    }
    if (id === current) {
      // Changed their mind before the wipe swapped tabs: call it off.
      transition?.kill();
      heading = null;
      $('.wipe').style.display = 'none';
      return;
    }
    if (current === null) swap(id);
    else if (env.reduced) {
      swap(id);
      outlet.focus({ preventScroll: true });
    } else {
      heading = id;
      wipeTo(id);
    }
  }

  /** Section links, and Home while it is open: these may only need a scroll. True when handled here. */
  function scrollWithinTab(e: MouseEvent): boolean {
    const link = closestFrom(e.target, '[data-section], [data-tab="home"]');
    if (!link) return false;
    const section = link.dataset.section;
    if (!section) {
      if (current === 'home') scrollToTarget('#main');
      return false;
    }
    // Every tab ends with its own contact block, so Contact stays on whichever tab is showing.
    if (section !== 'contact' && (heading ?? current) !== 'home') return false;
    e.preventDefault();
    const target: SectionId = section === 'contact' ? 'contact' : 'experience';
    // Mid-transition, wait for the new tab instead of scrolling the one that is leaving.
    if (heading) pending = target;
    else jumpToSection(`#${target}`);
    return true;
  }

  /** Links to the site's own pages change the address without a reload. */
  function followRoute(e: MouseEvent) {
    const link = closestFrom(e.target, 'a[href]');
    if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin || url.hash || !isRoutePath(url.pathname)) return;
    e.preventDefault();
    navigate(url.pathname);
  }

  document.addEventListener('click', (e) => {
    // New-tab clicks, and clicks something else already handled, are left to the browser.
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (!scrollWithinTab(e)) followRoute(e);
  });

  // Each tab opens at the top, so the browser must not restore an old scroll position on Back.
  window.history.scrollRestoration = 'manual';
  window.addEventListener('popstate', go);
  go();
}
