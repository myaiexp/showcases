// Navigation Arrows: previous and next arrows that switch off at either end
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Click the arrows, or drag. Watch the arrow dim at each end." });
  const swiperEl = h('div.swiper', [
    h('div.swiper-wrapper', range(6).map(slide)),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );

  const report = (): void =>
    stage.info(`activeIndex: ${swiper.activeIndex}  ·  isBeginning: ${swiper.isBeginning}  ·  isEnd: ${swiper.isEnd}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('navigation: { nextEl, prevEl }');
    // The arrows cannot be clicked in a card, so the slider steps itself and walks back at the end.
    stage.every(1500, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('Each arrow dims (swiper-button-disabled) when there is nowhere left to go.');
    stage.button('First', { onClick: () => swiper.slideTo(0) });
    stage.button('Last', { onClick: () => swiper.slideTo(swiper.slides.length - 1) });
  }

  return stage.dispose;
};

export default mount;
