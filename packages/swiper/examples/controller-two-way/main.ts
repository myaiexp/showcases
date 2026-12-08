// Controller Two-Way: two sliders that move together
import Swiper from 'swiper';
import { Controller } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/controller';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag either slider; the other follows." });
  const topEl = h('div.swiper.top', [h('div.swiper-wrapper', range(6).map(slide))]);
  const bottomEl = h('div.swiper.bottom', [h('div.swiper-wrapper', range(6).map((i) => h('div.swiper-slide', [h('img', { src: picture(i + 6), alt: '' })])))]);
  stage.root.append(topEl, bottomEl);

  const a = stage.own(new Swiper(topEl, { modules: [Controller], grabCursor: true }));
  const b = stage.own(new Swiper(bottomEl, { modules: [Controller], grabCursor: true }));
  a.controller.control = b;
  b.controller.control = a;

  const report = (): void => stage.info(`top.activeIndex: ${a.activeIndex}  ·  bottom.activeIndex: ${b.activeIndex}`);
  a.on('slideChange', report);
  b.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('a.controller.control = b; b.controller.control = a');
    stage.every(1500, () => (a.isEnd ? a.slideTo(0) : a.slideNext()));
  } else {
    stage.say('Each slider has the other as its control, so a move on either is passed on.');
    stage.button('Top: next', { onClick: () => a.slideNext() });
    stage.button('Bottom: previous', { onClick: () => b.slidePrev() });
  }

  return stage.dispose;
};

export default mount;
