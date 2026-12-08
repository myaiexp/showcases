// Autoplay Reverse Direction: reverseDirection makes autoplay run backwards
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
  const stage = createStage(el, ctx, { hint: "Toggle reverseDirection and watch the slide numbers count up or down." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      autoplay: { delay: stage.preview ? 1300 : 2000, reverseDirection: true },
    }),
  );

  const report = (): void =>
    stage.info(`realIndex: ${swiper.realIndex}  ·  reverseDirection: ${(swiper.params.autoplay as { reverseDirection: boolean }).reverseDirection}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('autoplay: { reverseDirection: true }');
  } else {
    stage.say('Reversed autoplay steps back one slide per delay, wrapping around with loop.');
    stage.toggle('reverseDirection', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.autoplay as object, { reverseDirection: on });
        report();
      },
    });
  }

  return stage.dispose;
};

export default mount;
