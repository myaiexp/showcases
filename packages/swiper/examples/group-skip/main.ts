// Group Skip: slidesPerGroupSkip leaves the first slides out of grouping
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'The first two clicks move one slide each; after that, three at a time.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(14).map((i) =>
        h('div.swiper-slide', { style: `background:${i < 2 ? '#56627a' : scene(i).tint}` }, [`${i + 1}`, h('small', i < 2 ? 'single' : 'grouped')]),
      ),
    ),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  // Slides 1 and 2 are stepped through singly; from slide 3 on, slidesPerGroup applies.
  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      slidesPerView: 3,
      slidesPerGroup: 3,
      slidesPerGroupSkip: 2,
      spaceBetween: 10,
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  snapGrid: ${swiper.snapGrid.length} snaps`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.every(1400, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('slidesPerGroupSkip: 2');
  } else {
    stage.say('slidesPerGroupSkip: 2 keeps the first two slides out of the groups of three.');
  }

  return stage.dispose;
};

export default mount;
