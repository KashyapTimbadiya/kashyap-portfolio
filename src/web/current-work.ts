// "On my desk now": the ShaktiMind app and website, with the site's screen recording.
import { gsap } from 'gsap';
import { currentIntro, currentProjects, type CurrentProject } from '../data/current';
import { env, $$ } from '../core/env';
import type { Scope } from '../core/scope';
import { esc } from '../core/utils';
import { duckMusic } from '../audio/music';

const media = (p: CurrentProject) =>
  `<video src="${esc(p.video)}" poster="${esc(p.poster)}" muted loop playsinline controls preload="none" aria-label="Screen recording: ${esc(p.title)}"></video>`;

export function renderCurrentWork(): string {
  return `
    <section class="section desk" data-chapter="Working on now">
      <div class="wrap">
        <header class="head">
          <p class="eyebrow"><span class="dot"></span>In progress · 2026</p>
          <h2 class="title">On my <em>desk now</em></h2>
          <p class="desk__intro">${esc(currentIntro)}</p>
        </header>
        ${currentProjects.map((p, i) => `
          <article class="build build--${i % 2 ? 'flip' : 'plain'}">
            <div class="build__screen">
              <div class="build__bar" aria-hidden="true"><i></i><i></i><i></i></div>
              ${media(p)}
            </div>
            <div class="build__info reveal">
              <p class="build__kind">${esc(p.kind)} · ShaktiMind</p>
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.summary)}</p>
              <ul>${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>
          </article>`).join('')}
      </div>
    </section>`;
}

/**
 * The recording plays by itself, muted, while it's on screen, unless the visitor paused it.
 * Nothing downloads until it first scrolls into view.
 */
function mountRecording(video: HTMLVideoElement, scope: Scope) {
  let pausedByUs = false;
  let pausedByVisitor = false;
  let onScreen = false;

  const resume = () => {
    if (onScreen && !pausedByVisitor) video.play().catch(() => undefined);
  };

  const pause = () => {
    if (video.paused) return;
    pausedByUs = true;
    video.pause();
  };

  scope.on(video, 'pause' as keyof HTMLElementEventMap, () => {
    // A pause while the page is hidden is the phone's doing (screen lock, app switch).
    if (!pausedByUs && !document.hidden) pausedByVisitor = true;
    pausedByUs = false;
    duckMusic(false);
  });
  const quietSoundtrack = () => duckMusic(!video.paused && !video.muted);
  scope.on(video, 'play' as keyof HTMLElementEventMap, () => { pausedByVisitor = false; quietSoundtrack(); });
  scope.on(video, 'volumechange' as keyof HTMLElementEventMap, quietSoundtrack);

  scope.onVisible(video, (visible) => {
    onScreen = visible;
    if (visible) resume();
    else pause();
  });
  scope.on(document, 'visibilitychange', () => { if (!document.hidden) resume(); });
  scope.add(() => {
    pause();
    duckMusic(false);
  });
}

export function mountCurrentWork(root: HTMLElement, scope: Scope) {
  $$<HTMLVideoElement>('.build video', root).forEach((video) => mountRecording(video, scope));
  if (env.reduced) return;
  // Each screen swings upright as it scrolls into view.
  $$('.build__screen', root).forEach((screen, i) => {
    gsap.fromTo(screen,
      { rotateY: i % 2 ? -24 : 24, rotateX: 10, scale: 0.86, transformPerspective: 1300 },
      { rotateY: 0, rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: screen, start: 'top 95%', end: 'top 35%', scrub: 0.5 } });
  });
}
