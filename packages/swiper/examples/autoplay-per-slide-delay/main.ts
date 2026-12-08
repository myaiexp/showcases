// Autoplay Per-Slide Delay: data-swiper-autoplay gives each slide its own delay
import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const DELAYS = [600, 3000, 1500, 900, 2500];
const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', { 'data-swiper-autoplay': DELAYS[i] }, [
    h('img', { src: picture(i), alt: scene(i).title }),
    h('span.cap', `${scene(i).title} · ${DELAYS[i]} ms`),
  ]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Watch how long each slide stays: the badge shows the delay set on its attribute." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(DELAYS.length).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      autoplay: { delay: 2000 },
    }),
  );

  const report = (): void =>
    stage.info(`realIndex: ${swiper.realIndex}  ·  this slide waits ${DELAYS[swiper.realIndex]} ms (data-swiper-autoplay)  ·  global delay: 2000 ms`);
  swiper.on('slideChange', report);
  report();

  stage.say(stage.preview ? 'data-swiper-autoplay="600"' : 'The attribute wins over the global delay for as long as that slide is active.');

  return stage.dispose;
};

export default mount;
