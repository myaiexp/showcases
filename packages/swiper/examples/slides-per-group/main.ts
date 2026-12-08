// Slides per Group: one swipe or arrow click moves a whole page of slides
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Each arrow click moves three slides: one bullet per group.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(12).map((i) => h('div.swiper-slide', { style: `background:${scene(Math.floor(i / 3) * 3).tint}` }, `${i + 1}`)),
    ),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination],
      slidesPerView: 3,
      slidesPerGroup: 3,
      spaceBetween: 10,
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  snapIndex: ${swiper.snapIndex}  ·  snapGrid.length: ${swiper.snapGrid.length}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.every(1500, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('slidesPerGroup: 3');
  } else {
    stage.say('slidesPerGroup: 3 with slidesPerView: 3 pages through the slides three at a time.');
  }

  return stage.dispose;
};

export default mount;
