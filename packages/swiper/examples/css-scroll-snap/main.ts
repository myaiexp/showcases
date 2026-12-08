// CSS Scroll Snap: cssMode hands scrolling to the browser's native scroll snap
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Scroll with a trackpad or touch: it is a native scroll container now.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 640, 400), alt: scene(i).title })])),
    ),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  // The wrapper becomes overflow: auto with scroll-snap; Swiper no longer moves it with transforms.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination],
      cssMode: true,
      slidesPerView: 1.2,
      spaceBetween: 10,
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  const report = (): void => {
    const w = swiper.wrapperEl;
    stage.info(`wrapper.scrollLeft: ${Math.round(w.scrollLeft)}  ·  scroll-snap-type: ${getComputedStyle(w).scrollSnapType}  ·  activeIndex: ${swiper.activeIndex}`);
  };
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.every(1500, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('cssMode: true');
  } else {
    stage.say('cssMode uses CSS Scroll Snap: fewer features, browser-native scrolling.');
  }

  return stage.dispose;
};

export default mount;
