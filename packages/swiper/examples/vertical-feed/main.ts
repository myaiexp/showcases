// Vertical Feed: a full-screen vertical feed you scroll one post at a time, wheel or swipe
import Swiper from 'swiper';
import { Keyboard, Mousewheel, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const LIKES = [1204, 87, 9312, 455, 2310, 61, 780, 15022];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, width: 280, hint: 'Scroll with the mouse wheel, the arrow keys, or drag up and down.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) =>
        h('div.swiper-slide', [
          h('img', { src: picture(i + 4, 360, 640), alt: '' }),
          h('div.side', [h('b', '♥'), h('span', LIKES[i]!.toLocaleString('en'))]),
          h('div.post', [h('b', `@${scene(i + 4).title.toLowerCase().replace(' ', '.')}`), h('span', scene(i + 4).place)]),
        ]),
      ),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Mousewheel, Keyboard, Pagination],
      direction: 'vertical',
      speed: 500,
      // One wheel gesture moves one post; at the ends the page scrolls on.
      mousewheel: { releaseOnEdges: true, thresholdDelta: 30 },
      // Keyboard listens on document: only the full view takes keys.
      keyboard: { enabled: !stage.preview },
      pagination: { el: '.swiper-pagination', dynamicBullets: true },
    }),
  );
  swiper.on('slideChange', (s) => stage.info(`direction: 'vertical'  ·  activeIndex: ${s.activeIndex}`));
  stage.info(`direction: 'vertical'  ·  activeIndex: 0`);

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.say("direction: 'vertical'");
    stage.play(async () => {
      for (;;) {
        for (let i = 0; i < 3; i++) {
          await ghost.drag(0, -90, { ms: 220 });
          await stage.wait(1100);
        }
        swiper.slideTo(0, 900);
        await stage.wait(1600);
      }
    });
  } else {
    stage.say('A vertical slider with mousewheel and keyboard control: one post per step.');
  }

  return stage.dispose;
};

export default mount;
