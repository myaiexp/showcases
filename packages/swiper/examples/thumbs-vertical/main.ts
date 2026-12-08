// Thumbs Vertical Strip: thumbnails stacked down the side of the main slider
import Swiper from 'swiper';
import { FreeMode, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNT = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Click a thumbnail in the left strip." });
  const thumbsEl = h('div.swiper.strip', [
    h('div.swiper-wrapper', range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 160, 100), alt: scene(i).title })]))),
  ]);
  const mainEl = h('div.swiper.main', [
    h('div.swiper-wrapper', range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]))),
  ]);
  stage.root.append(thumbsEl, mainEl);

  const thumbs = stage.own(
    new Swiper(thumbsEl, {
      modules: [FreeMode],
      direction: 'vertical',
      slidesPerView: stage.preview ? 3 : 4,
      spaceBetween: 8,
      freeMode: true,
      watchSlidesProgress: true,
    }),
  );
  const main = stage.own(
    new Swiper(mainEl, {
      modules: [Thumbs],
      spaceBetween: 8,
      thumbs: { swiper: thumbs, autoScrollOffset: 1 },
    }),
  );

  const report = (): void => stage.info(`main.activeIndex: ${main.activeIndex}  ·  thumbs.activeIndex: ${thumbs.activeIndex}  ·  autoScrollOffset: 1`);
  main.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say("thumbs: { autoScrollOffset: 1 }, direction: 'vertical'");
    const ghost = createGhost(stage, mainEl);
    stage.play(async () => {
      for (;;) {
        for (const i of [2, 3, 1, 0]) {
          await stage.wait(1300);
          await ghost.tap(thumbs.slides[i]!);
        }
      }
    });
  } else {
    stage.say('autoScrollOffset 1 scrolls the strip as soon as the active thumbnail is one from its edge.');
    stage.button('Next', { onClick: () => main.slideNext() });
    stage.button('Previous', { onClick: () => main.slidePrev() });
  }

  return stage.dispose;
};

export default mount;
