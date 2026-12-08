// Photo Viewer: a big picture with a thumbnail strip below, synced by the Thumbs module
import Swiper from 'swiper';
import { FreeMode, Navigation, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNT = 10;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Click a thumbnail, or swipe the big picture: the strip follows.' });

  const mainEl = h('div.swiper.main', [
    h(
      'div.swiper-wrapper',
      range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 760, 440), alt: scene(i).title })])),
    ),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  const thumbsEl = h('div.swiper.strip', [
    h(
      'div.swiper-wrapper',
      range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 160, 100), alt: '' })])),
    ),
  ]);
  stage.root.append(mainEl, thumbsEl);

  // The thumbs slider is created first and handed to the main one.
  const thumbs = stage.own(
    new Swiper(thumbsEl, {
      modules: [FreeMode],
      slidesPerView: stage.preview ? 4.5 : 6.5,
      spaceBetween: 8,
      freeMode: true,
      watchSlidesProgress: true,
    }),
  );
  const main = stage.own(
    new Swiper(mainEl, {
      modules: [Thumbs, Navigation],
      spaceBetween: 10,
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      thumbs: { swiper: thumbs, autoScrollOffset: 1 },
    }),
  );
  main.on('slideChange', (s) => stage.info(`main.activeIndex: ${s.activeIndex}  ·  ${scene(s.activeIndex).title}`));
  stage.info(`main.activeIndex: 0  ·  ${scene(0).title}`);

  if (stage.preview) {
    stage.every(1400, () => (main.isEnd ? main.slideTo(0) : main.slideNext()));
    stage.say('thumbs: { swiper: thumbs }');
  } else {
    stage.say('Thumbs: the active thumbnail gets swiper-slide-thumb-active and the strip scrolls to keep it in view.');
  }

  return stage.dispose;
};

export default mount;
