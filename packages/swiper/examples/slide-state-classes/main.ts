// Slide State Classes: style active, previous and next slides through Swiper's classes
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'No effect module: just CSS on the classes Swiper moves from slide to slide.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 400, 300), alt: '' }), h('span.badge')])),
    ),
  ]);
  stage.root.append(swiperEl);

  // Custom class names: style.css targets .is-current, .is-before and .is-after.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      slidesPerView: 3,
      centeredSlides: true,
      spaceBetween: 10,
      loop: true,
      slideToClickedSlide: true,
      slideActiveClass: 'is-current',
      slidePrevClass: 'is-before',
      slideNextClass: 'is-after',
    }),
  );
  const label = (): void => {
    for (const slide of swiper.slides) {
      const badge = slide.querySelector('.badge')!;
      badge.textContent = slide.classList.contains('is-current') ? 'is-current' : slide.classList.contains('is-before') ? 'is-before' : slide.classList.contains('is-after') ? 'is-after' : '';
    }
    stage.info(`slideActiveClass: 'is-current'  ·  slidePrevClass: 'is-before'  ·  slideNextClass: 'is-after'`);
  };
  swiper.on('slideChange', label);
  swiper.on('loopFix', label);
  label();

  if (stage.preview) {
    stage.every(1400, () => swiper.slideNext());
    stage.say("slideActiveClass: 'is-current'");
  } else {
    stage.say('Swiper only moves classes; the scale and tilt are this example’s CSS.');
  }

  return stage.dispose;
};

export default mount;
