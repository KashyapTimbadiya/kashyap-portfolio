import '@fontsource-variable/syne';
import '@fontsource-variable/space-grotesk';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/800.css';
import './styles/base.css';
import './styles/chrome.css';
import './styles/home.css';
import './styles/hero.css';
import './styles/tabs.css';
import './styles/work.css';
import './styles/footer.css';
import './styles/mobile.css';

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $ } from './core/env';
import { profile } from './data/profile';
import { initScroll } from './core/scroll';
import { createRouter } from './core/router';
import { bindUiSounds } from './audio/sound';
import { createStage } from './hero/stage';
import { runIntro } from './ui/intro';
import { initHud } from './ui/hud';
import { initMenu } from './ui/menu';
import { initGlobalEffects, revealView } from './ui/effects';
import { homeView } from './views/home';
import { webView } from './views/web';

const { stage, attach } = createStage();

/** 3D is an enhancement: if WebGL fails, the rest of the site still works. */
async function loadParticles() {
  try {
    await document.fonts.load('800 100px "JetBrains Mono"');
    const { createParticles } = await import('./hero/particles');
    attach(createParticles($<HTMLCanvasElement>('.stage')));
  } catch (error) {
    console.warn('3D scene disabled:', error);
    document.documentElement.classList.add('no-webgl');
  }
}

initScroll();
bindUiSounds();
initGlobalEffects();
createRouter({
  views: { home: homeView, web: webView },
  stage,
  afterMount: revealView,
});
initHud(stage);
initMenu();

$('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  $('#main').focus();
});

const particlesReady = loadParticles();

/** The loader waits for the photo so the cover never pops in late. */
function loadPhoto() {
  const photo = new Image();
  photo.src = profile.cutout;
  return photo.decode().catch(() => undefined);
}

void runIntro(Promise.all([document.fonts.ready, particlesReady, loadPhoto()])).then(() => {
  document.dispatchEvent(new CustomEvent('kt:enter'));
  void particlesReady.then(() => stage.intro());
  ScrollTrigger.refresh();
});
window.addEventListener('load', () => ScrollTrigger.refresh());
