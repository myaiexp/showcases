// Change Direction: switch a live slider between horizontal and vertical
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, padding: 16, hint: 'Flip the direction: the slider keeps its slide and its state.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, { modules: [Pagination], spaceBetween: 10, pagination: { el: '.swiper-pagination', clickable: true } }),
  );
  // changeDirection() with no argument flips to the other one; the event reports it.
  swiper.on('changeDirection', (s) => stage.info(`changeDirection → '${s.params.direction}'  ·  activeIndex kept: ${s.activeIndex}`));
  stage.info("direction: 'horizontal'");

  if (stage.preview) {
    stage.every(1100, (i) => (i % 3 === 2 ? swiper.changeDirection() : swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('changeDirection()');
  } else {
    stage.say('changeDirection() re-lays the same slider on the other axis.');
    stage.button('changeDirection()', { onClick: () => swiper.changeDirection() });
  }

  return stage.dispose;
};

export default mount;
