// Pagination Clickable Bullets: bullets that jump to their slide when clicked
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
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
  const stage = createStage(el, ctx, { hint: "Click any bullet to jump to that slide." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );

  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  bullets: ${swiper.pagination.bullets.length}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('pagination: { clickable: true }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        for (const i of [3, 1, 5, 0]) {
          await stage.wait(1100);
          await ghost.tap(swiper.pagination.bullets[i]!);
        }
      }
    });
  } else {
    stage.say('Without clickable the bullets only show where you are; with it they are links.');
  }

  return stage.dispose;
};

export default mount;
