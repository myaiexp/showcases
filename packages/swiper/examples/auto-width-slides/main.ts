// Auto Width Slides: slidesPerView 'auto' keeps each slide's own CSS width
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const TAGS = ['All', 'Mountains', 'Sea', 'Night sky', 'Deserts', 'Forests', 'Cities after dark', 'Snow', 'Volcanoes', 'Lakes', 'Northern lights'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 200, padding: 16, hint: 'Each chip is as wide as its label. Click one.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      TAGS.map((tag, i) => h('div.swiper-slide', { style: `--tint:${scene(i).tint}` }, tag)),
    ),
  ]);
  stage.root.append(swiperEl);

  // 'auto' measures each slide instead of dividing the container equally.
  const swiper = stage.own(
    new Swiper(swiperEl, { slidesPerView: 'auto', spaceBetween: 8, slideToClickedSlide: true, centeredSlides: false }),
  );
  const report = (): void =>
    stage.info(`slidesSizesGrid: [${swiper.slidesSizesGrid.map((w) => Math.round(w)).join(', ')}]`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.every(1100, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say("slidesPerView: 'auto'");
  } else {
    stage.say("With slidesPerView 'auto' the slides keep the widths their content gives them.");
  }

  return stage.dispose;
};

export default mount;
