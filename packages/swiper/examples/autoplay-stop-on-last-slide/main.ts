// Autoplay Stop on Last Slide: stopOnLastSlide ends autoplay at the final slide
import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}. ${scene(i).title}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Wait for the last slide, then toggle stopOnLastSlide and press Restart." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(5).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      autoplay: { delay: stage.preview ? 900 : 1400, stopOnLastSlide: true },
    }),
  );

  const report = (): void =>
    stage.info(`activeIndex: ${swiper.activeIndex}  ·  autoplay.running: ${swiper.autoplay.running}`);
  swiper.on('slideChange', report);
  swiper.on('autoplayStop', report);
  swiper.on('autoplayStart', report);
  report();

  if (stage.preview) {
    stage.say('autoplay: { stopOnLastSlide: true }');
    stage.play(async () => {
      for (;;) {
        await stage.wait(400);
        if (swiper.autoplay.running) continue;
        stage.say('stopped on the last slide');
        await stage.wait(2000);
        swiper.slideTo(0, 0);
        swiper.autoplay.start();
        stage.say('autoplay: { stopOnLastSlide: true }');
      }
    });
  } else {
    stage.say('It plays to the end and stops; start() brings it back.');
    stage.toggle('stopOnLastSlide', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.autoplay as object, { stopOnLastSlide: on });
      },
    });
    stage.button('Restart from first', {
      onClick: () => {
        swiper.slideTo(0, 0);
        swiper.autoplay.start();
      },
    });
  }

  return stage.dispose;
};

export default mount;
