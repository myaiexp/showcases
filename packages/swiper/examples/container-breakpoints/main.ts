// Container Breakpoints: slidesPerView and spaceBetween change with the slider's own width
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Resize the slider: each breakpoint key is a container width in px.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(10).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  // breakpointsBase 'container' measures the .swiper element, not the window.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      slidesPerView: 1,
      spaceBetween: 6,
      breakpointsBase: 'container',
      breakpoints: {
        240: { slidesPerView: 2, spaceBetween: 8 },
        400: { slidesPerView: 3, spaceBetween: 12 },
        560: { slidesPerView: 4, spaceBetween: 16 },
      },
    }),
  );
  let last = 'none yet';
  const report = (): void =>
    stage.info(`width: ${Math.round(swiper.width)}px  ·  slidesPerView: ${swiper.params.slidesPerView}  ·  spaceBetween: ${swiper.params.spaceBetween}\nlast breakpoint event: ${last}`);
  // The breakpoint event hands over the parameters of the breakpoint just entered.
  swiper.on('breakpoint', (_s, params) => {
    last = `{ slidesPerView: ${params.slidesPerView}, spaceBetween: ${params.spaceBetween} }`;
    report();
  });
  swiper.on('resize', report);

  const setWidth = (w: number): void => {
    swiperEl.style.width = `${w}px`;
  };
  setWidth(stage.width);
  report();

  if (stage.preview) {
    stage.frame((t) => setWidth(Math.round(150 + (stage.width - 150) * (0.5 + 0.5 * Math.sin(t / 1100)))));
    stage.say("breakpointsBase: 'container'");
  } else {
    stage.say('Breakpoints keyed on the container: 240, 400 and 560 px.');
    stage.slider('container width', { min: 160, max: stage.width, step: 10, value: stage.width, onInput: setWidth });
  }

  return stage.dispose;
};

export default mount;
