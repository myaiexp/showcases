// Slides per View: how many slides fit the container at once, fractions included
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1, 1.5, 2, 3, 4.3];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, padding: 16, hint: 'A fraction shows part of the next slide, inviting a swipe.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(10).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { slidesPerView: 1, spaceBetween: 10 }));

  const set = (n: number): void => {
    swiper.params.slidesPerView = n;
    swiper.update();
    stage.say(`slidesPerView: ${n}`);
    stage.info(`slidesPerView: ${n}  ·  slidesPerViewDynamic(): ${swiper.slidesPerViewDynamic()}`);
  };
  set(1);

  if (stage.preview) {
    stage.every(1600, (i) => set(VALUES[(i + 1) % VALUES.length]!));
  } else {
    stage.select('slidesPerView', { options: VALUES.map((v) => ({ value: v, label: String(v) })), value: 1, onChange: set });
  }

  return stage.dispose;
};

export default mount;
