// Pagination Vertical: bullets stacked beside a vertical slider
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag up and down, or click a bullet." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      direction: 'vertical',
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );

  const report = (): void => stage.info(`direction: ${swiper.params.direction}  ·  activeIndex: ${swiper.activeIndex}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say("direction: 'vertical'");
    stage.every(1200, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('Bullets lay themselves out along the slider axis.');
    stage.slider('vertical gap', {
      min: 2,
      max: 24,
      step: 1,
      value: 6,
      onInput: (v) => swiperEl.style.setProperty('--swiper-pagination-bullet-vertical-gap', `${v}px`),
    });
  }

  return stage.dispose;
};

export default mount;
