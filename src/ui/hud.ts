// The always-on layer: tabs, chapter name, timecode, sound equaliser and motion switch.
import { gsap } from 'gsap';
import { tabs, tabOrder } from '../data/profile';
import { store, type AppState } from '../core/state';
import { env, $, $$ } from '../core/env';
import { scrollDepth, velocity } from '../core/scroll';
import { pathFor } from '../core/routes';
import { navigate } from '../core/navigate';
import { timecode, esc } from '../core/utils';
import { setSound, play } from '../audio/sound';
import { currentTheme, feedScroll, onBeat, setMusicChord } from '../audio/music';
import { existingRig } from '../audio/rig';
import type { Particles } from '../hero/particles';

const RUNTIME_SECONDS = 180;
const KEYS: Record<string, number> = { '1': 1, '0': 0 };

/** One list for everything: the two tabs, then the two sections. */
export function renderTabs() {
  const views = tabOrder.map((id) => {
    const tab = tabs[id];
    return `<a href="${pathFor(id)}" data-tab="${id}" style="--tab:${tab.color}">${esc(tab.label)}</a>`;
  });
  const sections = ([['experience', 'Experience'], ['contact', 'Contact']] as const).map(([id, label]) =>
    `<a href="/${id}" data-section="${id}" style="--tab:var(--accent)">${label}</a>`);
  $('.tabs').innerHTML = [...views, ...sections].join('');
}

function paintTabs({ view }: AppState) {
  $$('[data-tab]').forEach((link) => {
    if (link.dataset.tab === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function drawEqualiser(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d');
  const rig = existingRig();
  if (!c) return;
  const bins = new Uint8Array(rig?.analyser.frequencyBinCount ?? 32);
  rig?.analyser.getByteFrequencyData(bins);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = getComputedStyle(canvas).color;
  const live = store.get().sound;
  for (let i = 0; i < 6; i += 1) {
    const h = live ? Math.max(2, ((bins[i * 3 + 1] ?? 0) / 255) * canvas.height) : 2;
    c.fillRect(i * 5, canvas.height - h, 3, h);
  }
}

function initSoundButton() {
  const button = $('[data-sound]');
  const paint = ({ sound }: AppState) => {
    $('span', button).textContent = sound ? 'Sound on' : 'Sound off';
    button.setAttribute('aria-pressed', String(sound));
  };
  button.addEventListener('click', () => {
    setSound(!store.get().sound);
    window.setTimeout(() => play('chime'), 60);
  });
  store.subscribe(paint);
  paint(store.get());
}

/** Watches the page: timecode, chapter name, chords and the scroll feed into music and 3D. */
function initTracking(stage: Particles) {
  let chapter = '';
  let shownDepth = -1;
  const equaliser = $<HTMLCanvasElement>('.eq');
  let frame = 0;

  gsap.ticker.add(() => {
    frame += 1;
    const speed = velocity();
    const depth = scrollDepth();
    feedScroll(speed);
    stage.setSpeed(speed);
    if (frame % 4 === 0) drawEqualiser(equaliser);
    if (depth !== shownDepth) {
      shownDepth = depth;
      $('.hud__tc').textContent = timecode(depth * RUNTIME_SECONDS);
      $('.progress i').style.transform = `scaleX(${depth})`;
    }
    if (frame % 6 !== 0) return;
    const sections = $$('#main [data-chapter]');
    const index = sections.reduce((found, el, i) => (el.getBoundingClientRect().top <= window.innerHeight * 0.5 ? i : found), 0);
    const name = sections[index]?.dataset.chapter ?? '';
    if (name === chapter) return;
    const first = chapter === '';
    chapter = name;
    // Light up the navbar link for the section being read.
    $$('[data-section]').forEach((link) => {
      if (link.dataset.section === sections[index]?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    $('[data-chapter-title]').textContent = name;
    setMusicChord(index);
    if (!first) play('section');
    $('[data-track]').textContent = currentTheme().name;
  });
}

export function initHud(stage: Particles) {
  renderTabs();
  store.subscribe(paintTabs);
  paintTabs(store.get());
  initSoundButton();
  initTracking(stage);

  onBeat((strength) => {
    stage.pulse(strength);
    if (!env.reduced) {
      gsap.fromTo(document.documentElement, { '--beat': strength }, { '--beat': 0, duration: 0.45, overwrite: 'auto' });
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.intro')) return;
    const target = e.target;
    if (target instanceof HTMLElement && target.closest('input, textarea')) return;
    const index = KEYS[e.key];
    const view = index === undefined ? undefined : tabOrder[index];
    if (view) navigate(pathFor(view));
  });
}
