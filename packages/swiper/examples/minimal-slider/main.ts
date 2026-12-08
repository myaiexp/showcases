// Minimal Slider: the docs' basic layout and new Swiper() with no modules at all
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 20, hint: 'Drag the slides with the mouse or a finger.' });

  // Slider main container > required wrapper > slides.
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `Slide ${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  // Core Swiper only: dragging, snapping and resistance at the ends need no module.
  const swiper = stage.own(new Swiper(swiperEl));

  swiper.on('slideChange', () => stage.info(`activeIndex: ${swiper.activeIndex}`));
  stage.info('activeIndex: 0');

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.say('new Swiper(el)');
    stage.play(async () => {
      for (;;) {
        for (let i = 0; i < 4; i++) {
          await ghost.drag(-120, 0, { ms: 300 });
          await stage.wait(700);
        }
        // Past the last slide the drag meets resistance and springs back.
        await ghost.drag(-110, 0, { ms: 500, hold: 200 });
        await stage.wait(700);
        swiper.slideTo(0, 1000);
        await stage.wait(1500);
      }
    });
  } else {
    stage.say('Three nested elements and one constructor call: a draggable slider.');
  }

  return stage.dispose;
};

export default mount;
