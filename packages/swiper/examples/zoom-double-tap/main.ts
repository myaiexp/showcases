// Zoom Double Tap: zoom into a picture by double click, wheel or pinch
import Swiper from 'swiper';
import { Zoom } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/zoom';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('div.swiper-zoom-container', [h('img', { src: picture(i), alt: scene(i).title })])]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Double-click a picture to zoom, drag to pan, double-click again to reset." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(4).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Zoom],
      zoom: { maxRatio: 3, minRatio: 1, toggle: true },
    }),
  );

  const report = (scale = 1): void => stage.info(`zoom.scale: ${scale.toFixed(2)}  ·  maxRatio: ${(swiper.params.zoom as { maxRatio: number }).maxRatio}`);
  swiper.on('zoomChange', (_s, scale) => report(scale));
  report();

  if (stage.preview) {
    stage.say('zoom: { maxRatio: 3, toggle: true }');
    // No pointer in a card, so the zoom is driven through its methods.
    stage.every(1700, (i) => {
      if (swiper.zoom.scale > 1) swiper.zoom.out();
      else if (i % 4 === 3) swiper.slideNext();
      else swiper.zoom.in();
    });
  } else {
    stage.say('Pinch or double-click zooms the current slide only; sliding to another slide starts at 1x.');
    stage.slider('maxRatio', {
      min: 1.5,
      max: 6,
      step: 0.5,
      value: 3,
      onInput: (v) => {
        Object.assign(swiper.params.zoom as object, { maxRatio: v });
        report(swiper.zoom.scale);
      },
    });
    stage.toggle('toggle (double click)', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.zoom as object, { toggle: on });
      },
    });
  }

  return stage.dispose;
};

export default mount;
