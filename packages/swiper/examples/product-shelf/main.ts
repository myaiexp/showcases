// Product Shelf: a free-scrolling row of product cards with momentum and a draggable scrollbar
import Swiper from 'swiper';
import { FreeMode, Mousewheel, Scrollbar } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/scrollbar';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const PRICES = [129, 89, 249, 59, 179, 99, 319, 149, 69, 209, 119, 279];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 340,
    hint: 'Flick the row: it keeps gliding after you let go. Drag the scrollbar or use the mouse wheel.',
  });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(12).map((i) =>
        h('div.swiper-slide', [
          h('img', { src: picture(i, 320, 240), alt: '' }),
          h('div.meta', [h('b', scene(i).title + ' print'), h('span.price', `€${PRICES[i]}`)]),
        ]),
      ),
    ),
    h('div.swiper-scrollbar'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [FreeMode, Scrollbar, Mousewheel],
      // Slides keep their CSS width; free mode lets the row stop anywhere.
      slidesPerView: 'auto',
      spaceBetween: 14,
      slidesOffsetBefore: 16,
      slidesOffsetAfter: 16,
      grabCursor: true,
      freeMode: { enabled: true, momentumRatio: 0.9, momentumBounce: true },
      scrollbar: { el: '.swiper-scrollbar', draggable: true, dragSize: 'auto' },
      mousewheel: { forceToAxis: true },
    }),
  );

  const report = (): void => stage.info(`progress: ${swiper.progress.toFixed(3)}  ·  translate: ${Math.round(swiper.translate)}px`);
  swiper.on('progress', report);
  report();

  if (stage.preview) {
    // Cards take no input, so a scripted finger flicks the row back and forth.
    const ghost = createGhost(stage, swiperEl);
    stage.say('freeMode: { enabled: true }');
    stage.play(async () => {
      for (;;) {
        await ghost.drag(-150, 0, { ms: 160 });
        await stage.wait(1500);
        await ghost.drag(-150, 0, { ms: 160 });
        await stage.wait(1500);
        await ghost.drag(260, 0, { ms: 180 });
        await stage.wait(1800);
      }
    });
  } else {
    stage.say('Free mode: no snapping, real momentum, a bounce at either end.');
  }

  return stage.dispose;
};

export default mount;
