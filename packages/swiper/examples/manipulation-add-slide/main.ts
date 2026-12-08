// Manipulation Add Slide at Index: addSlide inserts a slide at any position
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
  const stage = createStage(el, ctx, { hint: "Pick an index and press addSlide: the new slide appears at that position." });
  made = 0;
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(4).map(mk))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { modules: [Manipulation], slidesPerView: stage.preview ? 2 : 3, spaceBetween: 10 }));

  const report = (index?: number): void =>
    stage.info(`slides: ${swiper.slides.length}  ·  activeIndex: ${swiper.activeIndex}${index === undefined ? '' : `  ·  last call: addSlide(${index}, …)`}`);
  swiper.on('slideChange', () => report());
  report();
  const add = (index: number): void => {
    swiper.addSlide(index, mk());
    report(index);
  };

  if (stage.preview) {
    stage.say('addSlide(index, el)');
    stage.every(1500, () => {
      if (swiper.slides.length > 8) swiper.removeSlide([4, 5, 6, 7]);
      add(swiper.activeIndex + 1);
      swiper.slideNext();
    });
  } else {
    stage.say('The new slide takes the index you give; the ones after it move up by one.');
    let index = 1;
    stage.slider('index', { min: 0, max: 8, step: 1, value: index, onInput: (v) => (index = v) });
    stage.button('addSlide(index)', { onClick: () => add(Math.min(index, swiper.slides.length)) });
  }

  return stage.dispose;
};

export default mount;
