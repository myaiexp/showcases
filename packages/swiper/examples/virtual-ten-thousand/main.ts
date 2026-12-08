// Ten Thousand Virtual Slides: a slider of 10,000 slides with only a handful in the DOM
import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/virtual';
import type { Mount } from '@/types.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const TOTAL = 10000;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Drag, or jump anywhere with the slider: the DOM never holds more than a few slides.' });

  // virtual.slides: plain strings; Swiper renders only the window around the active slide.
  const slides = Array.from({ length: TOTAL }, (_, i) => `<b>${i + 1}</b><span>of ${TOTAL.toLocaleString('en')}</span>`);

  const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Virtual],
      slidesPerView: stage.preview ? 2 : 3,
      spaceBetween: 12,
      grabCursor: true,
      virtual: { slides },
    }),
  );

  const report = (): void => {
    const inDom = swiper.slides.length;
    stage.info(`slides: ${swiper.virtual.slides.length}  ·  in the DOM: ${inDom}  ·  rendered: ${swiper.virtual.from}…${swiper.virtual.to}  ·  active: ${swiper.activeIndex + 1}`);
    if (stage.preview) stage.say(`${TOTAL.toLocaleString('en')} slides, ${inDom} in the DOM`);
  };
  swiper.on('virtualUpdate', report);
  report();

  if (stage.preview) {
    stage.every(900, () => (swiper.activeIndex > TOTAL - 4 ? swiper.slideTo(0, 0) : swiper.slideTo(swiper.activeIndex + 7, 400)));
  } else {
    stage.say('Virtual: Swiper keeps just the slides near the active one in the DOM and swaps the rest.');
    const jump = stage.slider('go to slide', {
      min: 1, max: TOTAL, step: 1, value: 1,
      onInput: (v) => swiper.slideTo(v - 1, 0),
    });
    swiper.on('slideChange', () => jump?.set(swiper.activeIndex + 1));
    stage.button('Last', { onClick: () => swiper.slideTo(TOTAL - 1, 600) });
    stage.button('First', { onClick: () => swiper.slideTo(0, 600) });
  }

  return stage.dispose;
};

export default mount;
