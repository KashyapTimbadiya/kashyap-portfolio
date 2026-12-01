// Web tab: only web development work lives here.
import { renderWork, mountWork } from '../sections/work';
import { renderFooter, mountFooter } from '../sections/footer';
import { renderCarousel, mountCarousel } from '../web/carousel';
import { renderTags, mountTags } from '../web/tag-physics';
import { renderCurrentWork, mountCurrentWork } from '../web/current-work';
import { renderTabHero, mountTabHero } from './tab-hero';
import type { View } from './view';

export const webView: View = {
  render: () => renderTabHero({
    eyebrow: 'Frontend developer · full-stack range',
    word: 'WEB',
    line: 'React and Next.js products and client websites, with Node.js and NestJS when the feature needs a backend.',
  }) + renderCurrentWork() + renderCarousel() + renderWork() + renderTags() + renderFooter('web'),
  mount(root, scope, stage) {
    mountTabHero(root, scope, stage);
    mountCurrentWork(root, scope);
    mountCarousel(root, scope);
    mountWork();
    mountTags(root, scope);
    mountFooter(root, scope);
  },
};
