// Type custom with renderCustom writing any text you like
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
  const stage = createStage(el, ctx, { hint: "Slide and read the sentence under the picture." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(8).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      pagination: {
        el: '.swiper-pagination',
        type: 'custom',
        renderCustom: (_swiper, current, total) => {
          const squares = Array.from({ length: total }, (_, i) => (i < current ? '■' : '□')).join('');
          return `Picture ${current} of ${total}  <span class="squares">${squares}</span>`;
        },
      },
    }),
  );

  const report = (): void => stage.info(`pagination.el.textContent: "${swiper.pagination.el.textContent}"`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say("type: 'custom', renderCustom");
    stage.every(1100, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('renderCustom(swiper, current, total) returns whatever HTML the pagination element should hold.');
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
