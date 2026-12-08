// Your own buttons, outside the slider, as nextEl and prevEl
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Use the two pill buttons under the slider." });
  const prev = h('button.pill', { type: 'button' }, '← Back');
  const next = h('button.pill', { type: 'button' }, 'Forward →');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, h('div.strip', [prev, next]));

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      navigation: { nextEl: next, prevEl: prev, addIcons: false },
    }),
  );

  let log: string[] = [];
  const show = (what: string): void => {
    log = [what, ...log].slice(0, 4);
    stage.info(`navigation events (newest first):\n${log.join('\n')}`);
  };
  swiper.on('navigationNext', () => show('navigationNext'));
  swiper.on('navigationPrev', () => show('navigationPrev'));
  show('(click a button)');

  if (stage.preview) {
    stage.say('navigation: { nextEl: myButton }');
    stage.every(1500, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('Any element can be an arrow: Swiper only toggles its disabled class and calls slidePrev/slideNext.');
  }

  return stage.dispose;
};

export default mount;
