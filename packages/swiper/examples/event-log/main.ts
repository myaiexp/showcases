// Event Log: every slide-change and transition event, in the order Swiper fires them
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Swipe, or use the buttons: each event is logged as it fires.' });

  const list = h('ol.log');
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl, list);

  const log = (name: string, detail = ''): void => {
    list.prepend(h('li', [h('b', name), detail]));
    while (list.children.length > 14) list.lastElementChild!.remove();
  };

  // Events can be passed in `on` at creation, or attached later with swiper.on().
  const swiper = stage.own(
    new Swiper(swiperEl, {
      spaceBetween: 10,
      on: {
        slideChange: (s) => log('slideChange', ` ${s.previousIndex} → ${s.activeIndex}`),
        activeIndexChange: (s) => log('activeIndexChange', ` ${s.activeIndex}`),
        slideChangeTransitionStart: () => log('slideChangeTransitionStart'),
        slideChangeTransitionEnd: () => log('slideChangeTransitionEnd'),
      },
    }),
  );
  swiper.on('slideNextTransitionStart', () => log('slideNextTransitionStart'));
  swiper.on('slidePrevTransitionStart', () => log('slidePrevTransitionStart'));
  swiper.on('transitionStart', () => log('transitionStart'));
  swiper.on('transitionEnd', () => log('transitionEnd'));
  swiper.on('slideResetTransitionStart', () => log('slideResetTransitionStart', ' (snapped back)'));

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.say("swiper.on('slideChange', …)");
    stage.play(async () => {
      for (;;) {
        await ghost.drag(-100, 0, { x: 80, y: 70, ms: 250 });
        await stage.wait(900);
        await ghost.drag(-30, 0, { x: 80, y: 70, ms: 600 });
        await stage.wait(900);
        swiper.slideTo(0);
        await stage.wait(900);
      }
    });
  } else {
    stage.say('Newest first. A short drag that snaps back fires slideResetTransitionStart instead.');
    stage.button('slidePrev()', { onClick: () => swiper.slidePrev() });
    stage.button('slideNext()', { onClick: () => swiper.slideNext() });
    stage.button('slideTo(4)', { onClick: () => swiper.slideTo(4) });
  }

  return stage.dispose;
};

export default mount;
