// Story Player: full-bleed stories with segmented progress bars driven by autoplay time left
import Swiper from 'swiper';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNT = 6;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, width: 300, hint: 'Tap the left or right half to step; hold to pause.' });

  // One bar per story; each bar's fill is set from the autoplayTimeLeft event.
  const fills = range(COUNT).map(() => h('i'));
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(COUNT).map((i) =>
        h('div.swiper-slide', [
          h('img', { src: picture(i + 2, 360, 640), alt: '' }),
          h('div.caption', [h('b', scene(i + 2).title), h('span', scene(i + 2).place)]),
        ]),
      ),
    ),
  ]);
  const bars = h('div.bars', fills.map((fill) => h('div.bar', [fill])));
  stage.root.append(swiperEl, bars);

  const paint = (index: number, part: number): void =>
    fills.forEach((fill, i) => (fill.style.width = `${i < index ? 100 : i === index ? part * 100 : 0}%`));

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay, EffectFade],
      effect: 'fade',
      fadeEffect: { mode: 'cross-fade' },
      speed: 400,
      rewind: true,
      allowTouchMove: false,
      autoplay: { delay: stage.preview ? 2200 : 4000, disableOnInteraction: false },
      on: {
        // timeLeft in ms and percentage (1 → 0) until the next slide.
        autoplayTimeLeft(s, _timeLeft, percentage) {
          paint(s.activeIndex, 1 - percentage);
        },
        slideChange(s) {
          paint(s.activeIndex, 0);
          stage.info(`activeIndex: ${s.activeIndex}  ·  autoplay.paused: ${s.autoplay.paused}`);
        },
      },
    }),
  );

  if (!stage.preview) {
    // Like a stories app: tap halves to step, hold to pause.
    let downAt = 0;
    swiperEl.addEventListener(
      'pointerdown',
      (e) => {
        downAt = e.timeStamp;
        swiper.autoplay.pause();
      },
      { signal: stage.signal },
    );
    swiperEl.addEventListener(
      'pointerup',
      (e) => {
        const box = swiperEl.getBoundingClientRect();
        const held = e.timeStamp - downAt > 250;
        if (!held) {
          if (e.clientX - box.left < box.width / 2) swiper.slidePrev();
          else swiper.slideNext();
        }
        swiper.autoplay.resume();
      },
      { signal: stage.signal },
    );
    stage.say('Fade effect + autoplay: the autoplayTimeLeft event fills the bars.');
  } else {
    stage.say("on: { autoplayTimeLeft }");
  }
  paint(0, 0);

  return stage.dispose;
};

export default mount;
