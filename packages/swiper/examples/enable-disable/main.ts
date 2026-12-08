// Enable and Disable: switch a slider off entirely, controls and gestures included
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
  const stage = createStage(el, ctx, { height: 280, hint: 'Disable it, then try to swipe or click: nothing responds.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 1).tint}` }, `${i + 1}`)),
    ),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination],
      spaceBetween: 10,
      slidesPerView: 1.5,
      centeredSlides: true,
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  // disable() hides navigation, stops touch handling and adds the swiper-disabled class.
  swiper.on('enable', () => stage.info('enable  ·  swiper.enabled: true'));
  swiper.on('disable', () => stage.info('disable  ·  swiper.enabled: false'));
  stage.info('swiper.enabled: true');

  if (stage.preview) {
    stage.every(1000, (i) => {
      if (i % 6 === 3) swiper.disable();
      else if (i % 6 === 5) swiper.enable();
      else if (swiper.enabled) swiper.slideNext();
      stage.say(swiper.enabled ? 'swiper.enable()' : 'swiper.disable()');
    });
  } else {
    stage.say('enable() and disable() turn the whole slider on and off.');
    stage.button('disable()', { onClick: () => swiper.disable() });
    stage.button('enable()', { onClick: () => swiper.enable() });
  }

  return stage.dispose;
};

export default mount;
