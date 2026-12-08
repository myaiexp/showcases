// No Swiping: controls inside slides that dragging must not steal, via swiper-no-swiping
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 16, hint: 'Drag the bars inside each slide: they move, the slider does not. Drag elsewhere to swipe.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(4).map((i) =>
        h('div.swiper-slide', { style: `background:${scene(i + 6).tint}` }, [
          h('b', `Slide ${i + 1}`),
          // The class marks an area where a press never starts a swipe.
          h('div.swiper-no-swiping.panel', [h('div.knob'), h('span', 'swiper-no-swiping')]),
          h('div.panel.free', [h('span', 'this area swipes')]),
        ]),
      ),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { spaceBetween: 12, noSwiping: true, noSwipingClass: 'swiper-no-swiping' }));

  // The knob is a tiny custom slider: it only works because Swiper ignores presses on it.
  swiperEl.querySelectorAll<HTMLElement>('.swiper-no-swiping').forEach((panel) => {
    const knob = panel.querySelector<HTMLElement>('.knob')!;
    const move = (e: PointerEvent): void => {
      const box = panel.getBoundingClientRect();
      const x = Math.min(Math.max(e.clientX - box.left, 0), box.width);
      knob.style.left = `${x}px`;
      stage.info(`knob at ${Math.round((x / box.width) * 100)}%  ·  activeIndex still ${swiper.activeIndex}`);
    };
    panel.addEventListener('pointerdown', (e) => {
      panel.setPointerCapture(e.pointerId);
      move(e);
    }, { signal: stage.signal });
    panel.addEventListener('pointermove', (e) => e.buttons && move(e), { signal: stage.signal });
  });

  if (stage.preview) {
    let t = 0;
    stage.every(60, () => {
      t += 0.06;
      swiperEl.querySelectorAll<HTMLElement>('.knob').forEach((k) => (k.style.left = `${50 + Math.sin(t) * 45}%`));
    });
    stage.every(2200, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('noSwipingClass');
  } else {
    stage.say('Presses that start on a .swiper-no-swiping element never start a swipe.');
  }

  return stage.dispose;
};

export default mount;
