// Slide To: jump to any slide by index, with a chosen speed
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Pick a chapter: slideTo(index, speed) runs there in one transition.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 640, 360), alt: '' }), h('div.title', `${i + 1}. ${scene(i).title}`)])),
    ),
  ]);
  const chapters = h(
    'div.chapters',
    range(8).map((i) => h('button', { type: 'button' }, `${i + 1}`)),
  );
  stage.root.append(swiperEl, chapters);

  const swiper = stage.own(new Swiper(swiperEl, { spaceBetween: 10 }));
  let speed = 800;
  const go = (index: number): void => {
    swiper.slideTo(index, speed);
    chapters.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === index));
    stage.info(`swiper.slideTo(${index}, ${speed})`);
  };
  chapters.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => go(i), { signal: stage.signal }));
  go(0);

  if (stage.preview) {
    const ORDER = [5, 1, 7, 3, 0];
    stage.every(1600, (i) => go(ORDER[i % ORDER.length]!));
    stage.say('slideTo(index, speed)');
  } else {
    stage.say('slideTo moves straight to an index, past every slide in between.');
    stage.slider('speed', { min: 0, max: 2000, step: 100, value: speed, onInput: (v) => (speed = v) });
  }

  return stage.dispose;
};

export default mount;
