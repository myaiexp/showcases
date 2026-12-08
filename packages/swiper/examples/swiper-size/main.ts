// Swiper Size: the container's CSS size sets the slider, and a resize re-lays it out
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Change the width and height: the ResizeObserver re-measures the slides.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `Slide ${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  // The docs' only required custom CSS: a size for .swiper. Here it is set inline so it can change.
  const size = (w: number, hgt: number): void => {
    swiperEl.style.width = `${w}px`;
    swiperEl.style.height = `${hgt}px`;
  };
  size(stage.width * 0.8, stage.height * 0.75);

  // resizeObserver (default true) watches the container instead of the window.
  const swiper = stage.own(new Swiper(swiperEl, { spaceBetween: 10, resizeObserver: true }));
  swiper.on('resize', (s) => stage.info(`resize → swiper.width: ${Math.round(s.width)}px, swiper.height: ${Math.round(s.height)}px`));
  stage.info(`swiper.width: ${Math.round(swiper.width)}px, swiper.height: ${Math.round(swiper.height)}px`);

  if (stage.preview) {
    stage.frame((t) => size(140 + Math.sin(t / 900) * 90 + 50, 120 + Math.cos(t / 1300) * 30));
    stage.say('.swiper { width; height }');
  } else {
    stage.say('Swiper fills the .swiper box; it has no size of its own.');
    let w = stage.width * 0.8;
    let hgt = stage.height * 0.75;
    stage.slider('width', { min: 160, max: stage.width, step: 10, value: w, onInput: (v) => size((w = v), hgt) });
    stage.slider('height', { min: 80, max: stage.height, step: 10, value: hgt, onInput: (v) => size(w, (hgt = v)) });
  }

  return stage.dispose;
};

export default mount;
