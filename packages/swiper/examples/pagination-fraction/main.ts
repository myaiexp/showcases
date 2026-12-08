// Pagination Fraction: "3 / 9" style counter with formatted numbers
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
const pad = (n: number): string => String(n).padStart(2, '0');

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Slide and read the counter in the corner." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(9).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      pagination: {
        el: '.swiper-pagination',
        type: 'fraction',
        formatFractionCurrent: pad,
        formatFractionTotal: pad,
        renderFraction: (current, total) => `<span class="${current}"></span> of <span class="${total}"></span>`,
      },
    }),
  );

  const report = (): void => stage.info(`pagination.el.textContent: "${swiper.pagination.el.textContent}"`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say("type: 'fraction'");
    stage.every(1200, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('One counter element: current and total are padded to two digits and joined with "of".');
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
