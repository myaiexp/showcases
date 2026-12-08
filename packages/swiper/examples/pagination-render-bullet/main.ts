// RenderBullet turns each bullet into your own markup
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
  const stage = createStage(el, ctx, { hint: "Click a numbered chip to jump to its slide." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
        bulletClass: 'chip',
        bulletActiveClass: 'chip-active',
        renderBullet: (index, className) => `<span class="${className}">${index + 1}</span>`,
      },
    }),
  );

  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  active class: chip-active on bullet ${swiper.activeIndex + 1}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('renderBullet: (index, className) => html');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        for (const i of [2, 4, 1, 0]) {
          await stage.wait(1100);
          await ghost.tap(swiper.pagination.bullets[i]!);
        }
      }
    });
  } else {
    stage.say('The bullet markup is yours: here a numbered chip instead of a dot.');
  }

  return stage.dispose;
};

export default mount;
