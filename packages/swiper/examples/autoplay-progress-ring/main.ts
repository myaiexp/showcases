// Autoplay Progress Ring: a ring that drains with autoplayTimeLeft
import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "The ring empties as the slide's time runs out, then refills for the next one." });
  const secs = h('span', '');
  const ring = h('div.ring', [secs]);
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, ring);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      autoplay: { delay: stage.preview ? 2400 : 4000 },
    }),
  );

  swiper.on('autoplayTimeLeft', (_s, timeLeft, fraction) => {
    ring.style.setProperty('--left', String(Math.max(0, Math.min(1, fraction))));
    secs.textContent = (Math.max(0, timeLeft) / 1000).toFixed(1);
  });

  stage.say(stage.preview ? 'on("autoplayTimeLeft", (s, ms, fraction))' : 'fraction runs from 1 down to 0 for every slide; the ring is just a conic-gradient of it.');
  if (!stage.preview) stage.info('autoplayTimeLeft(swiper, timeLeft, percentage) fires every frame');

  return stage.dispose;
};

export default mount;
