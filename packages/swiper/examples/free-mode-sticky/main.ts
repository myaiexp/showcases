// Free Mode Sticky: sticky settles the glide on the nearest slide
import Swiper from 'swiper';
import { FreeMode } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('b.num', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Flick the row and see where it stops, with sticky on and off." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(16).map(tile))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [FreeMode],
      slidesPerView: stage.preview ? 2 : 3,
      spaceBetween: 12,
      grabCursor: true,
      freeMode: { enabled: true, sticky: true },
    }),
  );

  const report = (): void =>
    stage.info(`sticky: ${(swiper.params.freeMode as { sticky: boolean }).sticky}  ·  activeIndex: ${swiper.activeIndex}  ·  translate: ${Math.round(swiper.translate)} px`);
  swiper.on('slideChange', report);
  swiper.on('transitionEnd', report);
  report();

  if (stage.preview) {
    stage.say('freeMode: { sticky: true }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await stage.wait(1400);
        await ghost.drag(-130, 0, { ms: 220 });
        await stage.wait(2200);
        await ghost.drag(-90, 0, { ms: 220 });
        await stage.wait(2200);
        await ghost.drag(300, 0, { ms: 260 });
      }
    });
  } else {
    stage.say('Sticky keeps the free glide but ends it on a slide edge.');
    stage.toggle('sticky', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.freeMode as object, { sticky: on });
        report();
      },
    });
  }

  return stage.dispose;
};

export default mount;
