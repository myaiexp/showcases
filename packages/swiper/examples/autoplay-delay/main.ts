// Autoplay Delay: how long each slide stays before the next one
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
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Move the delay slider: the next slide change uses the new value." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(5).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      autoplay: { delay: stage.preview ? 1200 : 2500 },
    }),
  );

  if (stage.preview) {
    stage.say('autoplay: { delay: 1200 }');
  } else {
    let lastTenth = -1;
    swiper.on('autoplayTimeLeft', (_s, timeLeft) => {
      const tenth = Math.floor(timeLeft / 100);
      if (tenth === lastTenth) return;
      lastTenth = tenth;
      stage.info(`delay: ${(swiper.params.autoplay as { delay: number }).delay} ms  ·  time left on this slide: ${(timeLeft / 1000).toFixed(1)} s`);
    });
    stage.say('Each slide waits `delay` milliseconds; a drag or hover restarts the wait.');
    stage.slider('delay (ms)', {
      min: 500,
      max: 5000,
      step: 100,
      value: 2500,
      onInput: (v) => {
        Object.assign(swiper.params.autoplay as object, { delay: v });
      },
    });
  }

  return stage.dispose;
};

export default mount;
