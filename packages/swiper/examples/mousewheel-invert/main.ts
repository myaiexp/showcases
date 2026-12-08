// Mousewheel Invert: invert reverses which way the wheel moves the slides
import Swiper from 'swiper';
import { Mousewheel } from 'swiper/modules';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}. ${scene(i).title}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Scroll over the slider with invert off, then on." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Mousewheel],
      loop: true,
      speed: 500,
      mousewheel: { enabled: true, invert: false },
    }),
  );

  const invertNow = (): boolean => (swiper.params.mousewheel as { invert: boolean }).invert;
  const report = (): void => stage.info(`invert: ${invertNow()}  ·  realIndex: ${swiper.realIndex}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        for (const invert of [false, true]) {
          Object.assign(swiper.params.mousewheel as object, { invert });
          stage.say(`mousewheel: { invert: ${invert} }, wheel down`);
          for (let n = 0; n < 2; n++) {
            await stage.wait(1500);
            swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }));
          }
          await stage.wait(1000);
        }
      }
    });
  } else {
    stage.say('Wheel down normally means the next slide; inverted, it means the previous one.');
    stage.toggle('invert', {
      checked: false,
      onChange: (on) => {
        Object.assign(swiper.params.mousewheel as object, { invert: on });
        report();
      },
    });
  }

  return stage.dispose;
};

export default mount;
