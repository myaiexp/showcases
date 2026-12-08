// One-Way Movement: any swipe, left or right, moves the slider forward
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, padding: 16, hint: 'Swipe either way: it only ever goes forward, like flipping a deck.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, [`${i + 1}`, h('small', i ? '' : 'swipe me either way')])),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { oneWayMovement: true, loop: true, spaceBetween: 12 }));
  swiper.on('slideChange', (s) => stage.info(`swipeDirection: ${s.swipeDirection ?? '—'}  ·  realIndex: ${s.realIndex}`));

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.say('oneWayMovement: true');
    stage.play(async () => {
      for (;;) {
        await ghost.drag(-110, 0, { ms: 220 });
        await stage.wait(900);
        await ghost.drag(110, 0, { ms: 220 });
        await stage.wait(900);
      }
    });
  } else {
    stage.say('oneWayMovement: true turns every swipe into a step forward.');
  }

  return stage.dispose;
};

export default mount;
