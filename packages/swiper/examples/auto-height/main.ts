// Auto Height: the slider's height follows the active slide's content
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NOTES = [
  ['A short note.'],
  ['A longer one,', 'running over', 'three lines.'],
  ['Two lines,', 'right here.'],
  ['The tallest card', 'in the set has', 'five lines of', 'text, so the slider', 'grows to fit it.'],
  ['Back to one.'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, padding: 16, hint: 'Watch the box under the slider move as the height changes.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      NOTES.map((lines, i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, lines.map((l) => h('div', l)))),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl, h('div.below', 'content below the slider'));

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      autoHeight: true,
      spaceBetween: 12,
      speed: 500,
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );
  swiper.on('slideChange', (s) => stage.info(`autoHeight: true  ·  wrapper height → ${s.slides[s.activeIndex]!.offsetHeight}px`));

  if (stage.preview) {
    stage.every(1400, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('autoHeight: true');
  } else {
    stage.say('autoHeight animates the wrapper to the height of the active slide.');
  }

  return stage.dispose;
};

export default mount;
