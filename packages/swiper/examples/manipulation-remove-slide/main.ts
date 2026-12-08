// Manipulation Remove Slide: removeSlide takes one index or an array of them
import Swiper from 'swiper';
import { Manipulation } from 'swiper/modules';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

let made = 0;
const mk = (): HTMLElement => {
  made += 1;
  return h('div.swiper-slide', [h('img', { src: picture(made), alt: '' }), h('b.num', `${made}`)]);
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Remove slides one at a time, or the first and last together." });
  made = 0;
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(8).map(mk))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { modules: [Manipulation], slidesPerView: stage.preview ? 2 : 3, spaceBetween: 10 }));

  const report = (what = ''): void => stage.info(`slides: ${swiper.slides.length}  ·  activeIndex: ${swiper.activeIndex}${what && `  ·  ${what}`}`);
  swiper.on('slideChange', () => report());
  report();
  const refill = (): void => swiper.appendSlide(range(6).map(mk));
  const guard = (fn: () => void, what: string): void => {
    if (swiper.slides.length > 3) fn();
    else refill();
    report(what);
  };

  if (stage.preview) {
    stage.say('removeSlide(index) / removeSlide([i, j])');
    stage.every(1300, (i) => {
      guard(() => (i % 2 ? swiper.removeSlide([0, swiper.slides.length - 1]) : swiper.removeSlide(swiper.activeIndex)), '');
    });
  } else {
    stage.say('A single index removes one slide; an array removes them all in one pass.');
    stage.button('removeSlide(active)', { onClick: () => guard(() => swiper.removeSlide(swiper.activeIndex), 'removeSlide(activeIndex)') });
    stage.button('removeSlide(0)', { onClick: () => guard(() => swiper.removeSlide(0), 'removeSlide(0)') });
    stage.button('removeSlide([first, last])', {
      onClick: () => guard(() => swiper.removeSlide([0, swiper.slides.length - 1]), 'removeSlide([0, last])'),
    });
    stage.button('Refill 6', { onClick: refill });
  }

  return stage.dispose;
};

export default mount;
