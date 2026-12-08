// Slide Direction Lock: allowSlideNext and allowSlidePrev block one direction at runtime
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, hint: 'Lock a direction, then try swiping or clicking that way.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 2).tint}` }, `${i + 1}`)),
    ),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      spaceBetween: 12,
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  // The instance properties can be flipped at any time, unlike most parameters.
  const lock = (next: boolean, prev: boolean): void => {
    swiper.allowSlideNext = next;
    swiper.allowSlidePrev = prev;
    stage.info(`allowSlideNext: ${next}  ·  allowSlidePrev: ${prev}  ·  activeIndex: ${swiper.activeIndex}`);
  };
  lock(true, true);

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        lock(true, false);
        stage.say('allowSlidePrev = false');
        for (let i = 0; i < 2; i++) {
          await ghost.drag(-110, 0, { ms: 260 });
          await stage.wait(500);
        }
        await ghost.drag(110, 0, { ms: 400, hold: 200 });
        await stage.wait(900);
        lock(true, true);
        swiper.slideTo(0, 700);
        await stage.wait(1100);
      }
    });
  } else {
    stage.say('allowSlideNext and allowSlidePrev are switches on the instance.');
    stage.toggle('allowSlideNext', { checked: true, onChange: (v) => lock(v, swiper.allowSlidePrev) });
    stage.toggle('allowSlidePrev', { checked: true, onChange: (v) => lock(swiper.allowSlideNext, v) });
  }

  return stage.dispose;
};

export default mount;
