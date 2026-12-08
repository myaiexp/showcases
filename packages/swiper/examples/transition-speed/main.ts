// Transition Speed: the same slide change at speed 150, 600 and 1500 ms
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SPEEDS = [150, 600, 1500];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 330, padding: 12, hint: 'All three rows change slide at the same moment.' });

  // Three sliders that differ only in speed: the transition duration in ms.
  const sliders = SPEEDS.map((speed) => {
    const swiperEl = h('div.swiper', [
      h(
        'div.swiper-wrapper',
        range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 6).tint}` }, [`${i + 1}`, h('small', `speed: ${speed}`)])),
      ),
    ]);
    stage.root.append(swiperEl);
    return stage.own(new Swiper(swiperEl, { speed, slidesPerView: 2.2, spaceBetween: 8 }));
  });

  const step = (): void => {
    for (const s of sliders) {
      if (s.isEnd) s.slideTo(0);
      else s.slideNext();
    }
    stage.info(SPEEDS.map((speed, i) => `speed ${speed}: activeIndex ${sliders[i]!.activeIndex}`).join('   '));
  };
  stage.every(2200, step);

  stage.say(stage.preview ? 'speed: 150 / 600 / 1500' : 'speed is the duration of every transition, swipe or API call alike.');
  if (!stage.preview) {
    const fast = sliders[0]!;
    stage.slider('top row speed', {
      min: 50,
      max: 3000,
      step: 50,
      value: 150,
      onInput: (v) => {
        fast.params.speed = v;
        fast.el.querySelectorAll('small').forEach((s) => (s.textContent = `speed: ${v}`));
      },
    });
  }

  return stage.dispose;
};

export default mount;
