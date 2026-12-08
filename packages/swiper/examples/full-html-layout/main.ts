// Full HTML Layout: the docs' layout with pagination, arrows and scrollbar elements
import Swiper from 'swiper';
import { Navigation, Pagination, Scrollbar } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Use the arrows, the bullets, the scrollbar or a drag.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `Slide ${i + 1}`)),
    ),
    // If we need pagination
    h('div.swiper-pagination'),
    // If we need navigation buttons
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
    // If we need scrollbar
    h('div.swiper-scrollbar'),
  ]);
  stage.root.append(swiperEl);

  // The docs' initialisation: each module finds its element by selector inside this slider.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination, Scrollbar],
      loop: true,
      pagination: { el: '.swiper-pagination' },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      scrollbar: { el: '.swiper-scrollbar' },
    }),
  );
  swiper.on('realIndexChange', () => stage.info(`realIndex: ${swiper.realIndex}`));
  stage.info('realIndex: 0');

  if (stage.preview) {
    stage.every(1400, () => swiper.slideNext());
    stage.say('pagination + navigation + scrollbar');
  } else {
    stage.say('Pagination, navigation buttons and a scrollbar are plain elements the modules fill in.');
  }

  return stage.dispose;
};

export default mount;
