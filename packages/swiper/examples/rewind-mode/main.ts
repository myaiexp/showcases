// Rewind Mode: next on the last slide runs back to the first, without looping
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Press next on the last slide: the slider rewinds to the first.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 3).tint}` }, `${i + 1}`)),
    ),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  // Unlike loop, rewind leaves the slides where they are and animates back across all of them.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      rewind: true,
      speed: 600,
      spaceBetween: 10,
      slidesPerView: 1.4,
      centeredSlides: true,
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  swiper.on('slideChange', (s) => stage.info(`activeIndex: ${s.activeIndex}  ·  previousIndex: ${s.previousIndex}`));
  stage.info('activeIndex: 0');

  if (stage.preview) {
    stage.every(1100, () => swiper.slideNext());
    stage.say('rewind: true');
  } else {
    stage.say('rewind: true sends slideNext() on the last slide back to the first, and slidePrev() on the first to the last.');
  }

  return stage.dispose;
};

export default mount;
