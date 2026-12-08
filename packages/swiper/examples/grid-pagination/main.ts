// Grid With Pagination: a two-row grid paged by slidesPerGroup
import Swiper from 'swiper';
import { Grid, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/grid';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('b.num', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Click a bullet or drag: the grid pages three columns at a time." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(24).map(tile)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Grid, Pagination],
      slidesPerView: 3,
      slidesPerGroup: 3,
      spaceBetween: 10,
      grid: { rows: 2 },
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );

  const report = (): void => stage.info(`screen ${swiper.snapIndex + 1} of ${swiper.snapGrid.length}  ·  activeIndex: ${swiper.activeIndex}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('grid: { rows: 2 }, slidesPerGroup: 3');
    stage.every(1700, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('slidesPerGroup counts columns here, so each step moves a full screen of tiles.');
  }

  return stage.dispose;
};

export default mount;
