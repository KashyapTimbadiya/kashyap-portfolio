import { gsap } from 'gsap';
import { env, $, $$, closestFrom } from '../core/env';
import { lockScroll } from '../core/scroll';
import { setSound, play } from '../audio/sound';

const background = () => $$('#main, #chrome, .skip');

/** Counter that waits on real loading, then asks how to watch. Resolves on choice. */
export function runIntro(ready: Promise<unknown>): Promise<void> {
  const intro = $('.intro');
  const count = $('.intro__count', intro);
  const choose = $('.intro__choose', intro);
  lockScroll(true);
  background().forEach((el) => { el.inert = true; });

  const counter = { n: 0 };
  const paint = () => { count.textContent = String(Math.round(counter.n)).padStart(3, '0'); };
  const crawl = gsap.to(counter, { n: 90, duration: env.reduced ? 0 : 1.4, ease: 'power2.out', onUpdate: paint });
  const timeout = new Promise((resolve) => setTimeout(resolve, 5000));

  return new Promise<void>((resolve) => {
    void Promise.race([ready, timeout]).finally(() => {
      crawl.kill();
      gsap.to(counter, {
        n: 100, duration: env.reduced ? 0 : 0.5, onUpdate: paint,
        onComplete: () => {
          choose.hidden = false;
          intro.classList.add('is-ready');
          if (!env.reduced) gsap.from(choose.querySelectorAll('h2, button'), { y: 40, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' });
          $('[data-enter="sound"]', intro).focus({ preventScroll: true });
        },
      });
    });

    let done = false;
    const enter = (withSound: boolean) => {
      if (done) return;
      done = true;
      intro.classList.add('is-leaving');
      setSound(withSound);
      // The audio context needs a moment to wake before the first cue.
      window.setTimeout(() => play('chime'), 90);
      background().forEach((el) => { el.inert = false; });
      lockScroll(false);
      document.removeEventListener('keydown', onKey);
      gsap.to(intro, {
        clipPath: 'inset(0 0 100% 0)', duration: env.reduced ? 0 : 0.9, ease: 'expo.inOut',
        onComplete: () => intro.remove(),
      });
      resolve();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') enter(false); };
    document.addEventListener('keydown', onKey);
    intro.addEventListener('click', (e) => {
      const button = closestFrom(e.target, '[data-enter]');
      if (button) enter(button.dataset.enter === 'sound');
    });
  });
}
