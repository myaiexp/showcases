// Watch Overflow: too few slides to scroll locks the slider and hides its arrows
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Add and remove slides: at three or fewer the slider locks.' });

  const swiperEl = h('div.swiper', [
    h('div.swiper-wrapper'),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination],
      watchOverflow: true,
      slidesPerView: 3,
      spaceBetween: 10,
      pagination: { el: '.swiper-pagination' },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  // lock and unlock fire as the slide count crosses slidesPerView.
  swiper.on('lock', () => stage.say('lock: everything fits, so nothing scrolls'));
  swiper.on('unlock', () => stage.say('unlock: more slides than fit'));

  let count = 0;
  const setCount = (n: number): void => {
    count = n;
    swiper.wrapperEl.replaceChildren(
      ...range(n).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    );
    swiper.update();
    stage.info(`${n} slides, slidesPerView: 3  ·  isLocked: ${swiper.isLocked}`);
  };
  setCount(2);
  stage.say(swiper.isLocked ? 'lock: everything fits, so nothing scrolls' : 'unlock');

  if (stage.preview) {
    stage.every(1300, (i) => setCount([2, 3, 4, 6, 4, 3][i % 6]!));
  } else {
    stage.button('Remove a slide', { onClick: () => setCount(Math.max(1, count - 1)) });
    stage.button('Add a slide', { onClick: () => setCount(count + 1) });
  }

  return stage.dispose;
};

export default mount;
