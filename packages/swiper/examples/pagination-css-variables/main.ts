// Bullet size, gap, colour and opacity from custom properties
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the sliders and watch the bullets restyle." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, { modules: [Pagination], pagination: { el: '.swiper-pagination', clickable: true } }),
  );

  const v = { size: 8, gap: 4, opacity: 0.4, color: '#7aa2ff' };
  const apply = (): void => {
    swiperEl.style.setProperty('--swiper-pagination-bullet-size', `${v.size}px`);
    swiperEl.style.setProperty('--swiper-pagination-bullet-horizontal-gap', `${v.gap}px`);
    swiperEl.style.setProperty('--swiper-pagination-bullet-inactive-opacity', String(v.opacity));
    swiperEl.style.setProperty('--swiper-pagination-color', v.color);
    stage.info(
      `--swiper-pagination-bullet-size: ${v.size}px\n--swiper-pagination-bullet-horizontal-gap: ${v.gap}px\n--swiper-pagination-bullet-inactive-opacity: ${v.opacity}\n--swiper-pagination-color: ${v.color}`,
    );
  };
  apply();

  if (stage.preview) {
    stage.say('--swiper-pagination-bullet-size');
    stage.every(1100, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.frame((t) => {
      v.size = 11 + 4 * Math.sin(t / 500);
      v.gap = 6 + 4 * Math.sin(t / 700);
      swiperEl.style.setProperty('--swiper-pagination-bullet-size', `${v.size}px`);
      swiperEl.style.setProperty('--swiper-pagination-bullet-horizontal-gap', `${v.gap}px`);
    });
  } else {
    stage.say('Five custom properties cover the whole bullet look.');
    stage.slider('size', { min: 4, max: 24, step: 1, value: v.size, onInput: (n) => ((v.size = n), apply()) });
    stage.slider('horizontal gap', { min: 0, max: 20, step: 1, value: v.gap, onInput: (n) => ((v.gap = n), apply()) });
    stage.slider('inactive opacity', { min: 0.1, max: 1, step: 0.05, value: v.opacity, onInput: (n) => ((v.opacity = n), apply()) });
    stage.select('color', {
      options: [
        { value: '#7aa2ff', label: 'blue' },
        { value: '#ffd36e', label: 'amber' },
        { value: '#ff7a9a', label: 'rose' },
      ],
      value: v.color,
      onChange: (c) => ((v.color = c), apply()),
    });
  }

  return stage.dispose;
};

export default mount;
