// Thumbs Gallery: a big slider driven by a strip of thumbnails
import Swiper from 'swiper';
import { FreeMode, Navigation, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/thumbs';
import 'swiper/css/navigation';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNT = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Click a thumbnail, or drag the big picture. The active thumbnail stays lit." });
  const thumbsEl = h('div.swiper.strip', [
    h('div.swiper-wrapper', range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 160, 100), alt: scene(i).title })]))),
  ]);
  const mainEl = h('div.swiper.main', [
    h('div.swiper-wrapper', range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]))),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(mainEl, thumbsEl);

  // The thumbs slider is created first so the main one can point at it.
  const thumbs = stage.own(
    new Swiper(thumbsEl, {
      modules: [FreeMode],
      slidesPerView: stage.preview ? 4 : 5,
      spaceBetween: 8,
      freeMode: true,
      watchSlidesProgress: true,
    }),
  );
  const main = stage.own(
    new Swiper(mainEl, {
      modules: [Navigation, Thumbs],
      spaceBetween: 8,
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      thumbs: { swiper: thumbs },
    }),
  );

  const report = (): void => stage.info(`main.activeIndex: ${main.activeIndex}  ·  thumbs.slides[active] has swiper-slide-thumb-active`);
  main.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('thumbs: { swiper: thumbsSwiper }');
    const ghost = createGhost(stage, mainEl);
    stage.play(async () => {
      for (;;) {
        for (const i of [2, 5, 1, 0]) {
          await stage.wait(1300);
          await ghost.tap(thumbs.slides[i]!);
        }
      }
    });
  } else {
    stage.say('Two independent sliders kept in step: the thumbs one only decides which slide the main one shows.');
  }

  return stage.dispose;
};

export default mount;
