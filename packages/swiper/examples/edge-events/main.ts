// Edge Events: reachBeginning, reachEnd, toEdge and fromEdge light up the ends
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, padding: 16, hint: 'Swipe to either end: the edge glows on reachBeginning or reachEnd.' });

  const start = h('div.edge.start', 'reachBeginning');
  const end = h('div.edge.end', 'reachEnd');
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(7).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl, start, end);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      slidesPerView: 2.5,
      spaceBetween: 10,
      on: {
        reachBeginning: () => start.classList.add('on'),
        reachEnd: () => end.classList.add('on'),
        // fromEdge fires when the slider leaves either end, toEdge when it arrives at one.
        fromEdge: (s) => {
          start.classList.toggle('on', s.isBeginning);
          end.classList.toggle('on', s.isEnd);
          stage.info(`fromEdge  ·  isBeginning: ${s.isBeginning}  ·  isEnd: ${s.isEnd}`);
        },
        toEdge: (s) => stage.info(`toEdge  ·  isBeginning: ${s.isBeginning}  ·  isEnd: ${s.isEnd}`),
      },
    }),
  );
  start.classList.toggle('on', swiper.isBeginning);

  if (stage.preview) {
    let dir = 1;
    stage.every(800, () => {
      if (swiper.isEnd) dir = -1;
      if (swiper.isBeginning) dir = 1;
      if (dir > 0) swiper.slideNext();
      else swiper.slidePrev();
    });
    stage.say('reachBeginning / reachEnd');
  } else {
    stage.say('The edge events fire once per arrival, not on every move.');
  }

  return stage.dispose;
};

export default mount;
