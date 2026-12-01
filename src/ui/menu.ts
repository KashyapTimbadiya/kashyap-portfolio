// Phones only: the navbar lives behind a menu button and opens as a full screen.
// The links are the same ones the wide navbar shows; CSS decides which of the two is seen.
import { $ } from '../core/env';
import { lockScroll } from '../core/scroll';
import { play } from '../audio/sound';

const PHONE = '(max-width: 767px)';

export function initMenu() {
  const nav = $('.tabs');
  const main = $('#main');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'burger';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Menu');
  nav.id = 'site-menu';
  button.setAttribute('aria-controls', nav.id);
  button.innerHTML = '<i></i><i></i><i></i>';
  $('.hud').append(button);

  let open = false;

  function set(next: boolean) {
    if (next === open) return;
    open = next;
    button.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('is-menu', open);
    // Lets a short screen scroll the menu itself while the page stays still.
    nav.toggleAttribute('data-lenis-prevent', open);
    main.inert = open;
    lockScroll(open);
    // The links come before the button in the page, so the keyboard is moved into the menu.
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
    else if (nav.contains(document.activeElement)) button.focus({ preventScroll: true });
  }

  const wipe = $('.wipe');
  button.addEventListener('click', () => {
    // Mid tab change, the incoming tab would unlock the page behind an open menu.
    if (!open && wipe.style.display === 'block') return;
    set(!open);
    play('shutter');
  });
  // This runs before the router's page-wide handler, so scrolling is unlocked when it jumps.
  nav.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) set(false);
  });
  $('.hud__logo').addEventListener('click', () => set(false));
  window.addEventListener('hashchange', () => set(false));
  window.matchMedia(PHONE).addEventListener('change', (e) => { if (!e.matches) set(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    set(false);
    button.focus();
  });
}
