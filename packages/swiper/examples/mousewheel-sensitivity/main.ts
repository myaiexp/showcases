// The wheel scrolls a free-mode row, scaled by sensitivity
import Swiper from 'swiper';
import { FreeMode, Mousewheel } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('b.num', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Move the pointer over the row and turn the wheel. Change the sensitivity and try again." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(18).map(tile))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [FreeMode, Mousewheel],
      slidesPerView: 'auto',
      spaceBetween: 10,
      freeMode: { enabled: true },
      mousewheel: { enabled: true, sensitivity: stage.preview ? 3 : 1 },
    }),
  );

  const report = (): void =>
    stage.info(`sensitivity: ${(swiper.params.mousewheel as { sensitivity: number }).sensitivity}  ·  translate: ${Math.round(swiper.translate)} px`);
  swiper.on('setTranslate', report);
  report();

  if (stage.preview) {
    stage.say('mousewheel: { sensitivity: 3 }');
    // A scripted wheel: a burst of small wheel events straight at the slider.
    stage.play(async () => {
      for (;;) {
        await stage.wait(1200);
        for (let n = 0; n < 12; n++) {
          swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: 30, bubbles: true, cancelable: true }));
          await stage.wait(40);
        }
        await stage.wait(1500);
        for (let n = 0; n < 12; n++) {
          swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: -30, bubbles: true, cancelable: true }));
          await stage.wait(40);
        }
      }
    });
  } else {
    stage.say('Sensitivity is a plain multiplier on how far one wheel movement pushes the row.');
    stage.slider('sensitivity', {
      min: 0.2,
      max: 5,
      step: 0.1,
      value: 1,
      onInput: (v) => {
        Object.assign(swiper.params.mousewheel as object, { sensitivity: v });
        report();
      },
    });
  }

  return stage.dispose;
};

export default mount;
