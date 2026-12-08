// Instance on the Element: reach the Swiper instance later through the container's .swiper
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

/** The instance Swiper stored on its container: `element.swiper` (not in the DOM's own types). */
const swiperOf = (element: HTMLElement): Swiper => (element as unknown as { swiper: Swiper }).swiper;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 20, hint: 'The buttons never see the swiper variable: they read it off the element.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `Slide ${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);
  stage.own(new Swiper(swiperEl, { spaceBetween: 16, speed: 500 }));

  // After init, the instance is the `swiper` property of its container element.
  const step = (dir: 1 | -1): void => {
    const instance = swiperOf(swiperEl);
    if (dir > 0) instance.slideNext();
    else instance.slidePrev();
    stage.info(`document.querySelector('.swiper').swiper.activeIndex → ${instance.activeIndex}`);
  };
  stage.info(`swiperEl.swiper instanceof Swiper → ${swiperOf(swiperEl) instanceof Swiper}`);

  if (stage.preview) {
    let dir: 1 | -1 = 1;
    stage.every(1300, () => {
      const instance = swiperOf(swiperEl);
      if (instance.isEnd) dir = -1;
      else if (instance.isBeginning) dir = 1;
      step(dir);
    });
    stage.say('el.swiper.slideNext()');
  } else {
    stage.say('The container element keeps a reference to its Swiper instance.');
    stage.button('el.swiper.slidePrev()', { onClick: () => step(-1) });
    stage.button('el.swiper.slideNext()', { onClick: () => step(1) });
  }

  return stage.dispose;
};

export default mount;
