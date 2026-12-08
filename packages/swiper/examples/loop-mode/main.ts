// Loop Mode: endless sliding, with activeIndex and realIndex side by side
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
  const stage = createStage(el, ctx, { height: 280, hint: 'Keep pressing one arrow: the slider never reaches an end.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, [`${i + 1}`, h('small', `data index ${i}`)])),
    ),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  // Loop rearranges slide elements as you go: activeIndex is a DOM position, realIndex the original.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination],
      loop: true,
      slidesPerView: 3,
      centeredSlides: true,
      spaceBetween: 10,
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  realIndex: ${swiper.realIndex}`);
  swiper.on('slideChange', report);
  swiper.on('loopFix', () => stage.info(`loopFix: slides moved  ·  activeIndex: ${swiper.activeIndex}  ·  realIndex: ${swiper.realIndex}`));
  report();

  if (stage.preview) {
    stage.every(1100, () => swiper.slideNext());
    stage.say('loop: true');
  } else {
    stage.say('loop: true wraps around in both directions.');
    stage.button('slideToLoop(0)', { onClick: () => swiper.slideToLoop(0) });
  }

  return stage.dispose;
};

export default mount;
