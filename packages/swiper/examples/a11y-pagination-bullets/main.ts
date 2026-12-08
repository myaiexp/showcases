// Accessibility Pagination Bullets: clickable bullets become labelled buttons
import Swiper from 'swiper';
import { A11y, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Tab to the bullets, then press Enter on one. The panel lists their labels." });
  const readout = h('div.sr', '');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(5).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl, readout);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [A11y, Pagination],
      pagination: { el: '.swiper-pagination', clickable: true },
      a11y: { paginationBulletMessage: 'Show picture {{index}}' },
    }),
  );

  const report = (): void => {
    const bullets = swiper.pagination.bullets;
    const current = bullets.find((b) => b.getAttribute('aria-current') === 'true');
    readout.textContent = `focus lands on: "${current?.getAttribute('aria-label')}" (current)`;
    stage.info(bullets.map((b) => `${b.getAttribute('role')} "${b.getAttribute('aria-label')}"${b.getAttribute('aria-current') ? ' aria-current' : ''}`).join('\n'));
  };
  swiper.on('slideChange', report);
  swiper.on('paginationUpdate', report);
  report();

  if (stage.preview) {
    stage.say('a11y: { paginationBulletMessage }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        for (const i of [3, 1, 4, 0]) {
          await stage.wait(1300);
          await ghost.tap(swiper.pagination.bullets[i]!);
        }
      }
    });
  } else {
    stage.say('{{index}} in the message is replaced with the bullet number, counted from 1.');
  }

  return stage.dispose;
};

export default mount;
