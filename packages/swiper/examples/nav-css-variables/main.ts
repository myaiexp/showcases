// Size, offsets and colour of the arrows from CSS custom properties
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the sliders: each one sets a custom property on the .swiper element." });
  const swiperEl = h('div.swiper', [
    h('div.swiper-wrapper', range(5).map(slide)),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );

  const vars = { size: 44, sides: 10, top: 50, color: '#7aa2ff' };
  const apply = (): void => {
    swiperEl.style.setProperty('--swiper-navigation-size', `${vars.size}px`);
    swiperEl.style.setProperty('--swiper-navigation-sides-offset', `${vars.sides}px`);
    swiperEl.style.setProperty('--swiper-navigation-top-offset', `${vars.top}%`);
    swiperEl.style.setProperty('--swiper-navigation-color', vars.color);
    stage.info(
      `--swiper-navigation-size: ${vars.size}px\n--swiper-navigation-sides-offset: ${vars.sides}px\n--swiper-navigation-top-offset: ${vars.top}%\n--swiper-navigation-color: ${vars.color}`,
    );
  };
  apply();

  if (stage.preview) {
    stage.say('--swiper-navigation-size');
    stage.frame((t) => {
      vars.size = 30 + 14 * Math.sin(t / 500);
      vars.sides = 8 + 8 * Math.sin(t / 900);
      swiperEl.style.setProperty('--swiper-navigation-size', `${vars.size}px`);
      swiperEl.style.setProperty('--swiper-navigation-sides-offset', `${vars.sides}px`);
    });
  } else {
    stage.say('Arrow size, distance from the edge, height and colour are four custom properties.');
    stage.slider('size', { min: 20, max: 80, step: 1, value: vars.size, onInput: (v) => ((vars.size = v), apply()) });
    stage.slider('sides offset', { min: 0, max: 60, step: 1, value: vars.sides, onInput: (v) => ((vars.sides = v), apply()) });
    stage.slider('top offset %', { min: 15, max: 85, step: 1, value: vars.top, onInput: (v) => ((vars.top = v), apply()) });
    stage.select('color', {
      options: [
        { value: '#7aa2ff', label: 'blue' },
        { value: '#ffd36e', label: 'amber' },
        { value: '#ff7a9a', label: 'rose' },
        { value: '#ffffff', label: 'white' },
      ],
      value: vars.color,
      onChange: (v) => ((vars.color = v), apply()),
    });
  }

  return stage.dispose;
};

export default mount;
