// Pagination Progress Bar: a bar that fills as you move through the slides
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
  const stage = createStage(el, ctx, { hint: "Slide and watch the bar fill from the left; the slider changes its thickness." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(7).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      pagination: { el: '.swiper-pagination', type: 'progressbar' },
    }),
  );

  const report = (): void => {
    const fill = swiper.pagination.el.querySelector<HTMLElement>('.swiper-pagination-progressbar-fill');
    stage.info(`activeIndex: ${swiper.activeIndex} of ${swiper.slides.length}  ·  fill transform: ${fill?.style.transform ?? ''}`);
  };
  swiper.on('slideChange', report);
  swiper.on('progress', report);
  report();

  if (stage.preview) {
    stage.say("type: 'progressbar'");
    stage.every(1100, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('The fill is scaled with a transform, so it follows the slider smoothly.');
    stage.slider('bar size px', {
      min: 2,
      max: 16,
      step: 1,
      value: 4,
      onInput: (v) => swiperEl.style.setProperty('--swiper-pagination-progressbar-size', `${v}px`),
    });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
