// Centered Slides: the active slide sits in the middle, with bounds and without
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 330, padding: 12, hint: 'Top: centeredSlides. Bottom: plus centeredSlidesBounds, so no gap opens at either end.' });

  const make = (bounds: boolean): Swiper => {
    const swiperEl = h('div.swiper', [
      h(
        'div.swiper-wrapper',
        range(7).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
      ),
      h('div.tag', bounds ? 'centeredSlidesBounds: true' : 'centeredSlides: true'),
    ]);
    stage.root.append(swiperEl);
    return stage.own(
      new Swiper(swiperEl, {
        slidesPerView: 2.6,
        spaceBetween: 8,
        centeredSlides: true,
        centeredSlidesBounds: bounds,
        slideToClickedSlide: true,
      }),
    );
  };
  const plain = make(false);
  const bounded = make(true);

  let i = 0;
  const go = (index: number): void => {
    plain.slideTo(index);
    bounded.slideTo(index);
    stage.info(`slideTo(${index})  ·  translate ${Math.round(plain.translate)}px vs ${Math.round(bounded.translate)}px`);
  };
  const ORDER = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  stage.every(1300, () => go(ORDER[++i % ORDER.length]!));
  go(0);

  stage.say(stage.preview ? 'centeredSlides / centeredSlidesBounds' : 'Both rows centre the active slide; the bounded row stops at the edges.');

  return stage.dispose;
};

export default mount;
