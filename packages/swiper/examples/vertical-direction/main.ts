// Vertical Direction: direction 'vertical' stacks the slides and swipes up and down
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, padding: 16, hint: 'Drag up and down.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, [`Slide ${i + 1}`, h('small', '↕')])),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      direction: 'vertical',
      spaceBetween: 12,
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );
  swiper.on('slideChange', (s) => stage.info(`isHorizontal(): ${s.isHorizontal()}  ·  activeIndex: ${s.activeIndex}`));
  stage.info(`isHorizontal(): ${swiper.isHorizontal()}  ·  activeIndex: 0`);

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.say("direction: 'vertical'");
    stage.play(async () => {
      for (;;) {
        for (let i = 0; i < 4; i++) {
          await ghost.drag(0, -80, { ms: 260 });
          await stage.wait(600);
        }
        swiper.slideTo(0, 900);
        await stage.wait(1300);
      }
    });
  } else {
    stage.say('The same slider turned on its side; pagination moves to the right edge.');
  }

  return stage.dispose;
};

export default mount;
