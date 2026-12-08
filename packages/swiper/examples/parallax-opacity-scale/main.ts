// Elements fade and shrink while their slide is inactive
import Swiper from 'swiper';
import { Parallax, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/parallax';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [
    h('img.shot', { src: picture(i), alt: scene(i).title, 'data-swiper-parallax-scale': 0.55, 'data-swiper-parallax-opacity': 0.15 }),
    h('div.label', { 'data-swiper-parallax-x': -120, 'data-swiper-parallax-opacity': 0 }, scene(i).title),
  ]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag slowly: the next picture grows and brightens as it arrives." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Parallax, Pagination],
      parallax: true,
      speed: 700,
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );

  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  picture: scale 0.55, opacity 0.15 when inactive  ·  label: opacity 0, x -120`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('data-swiper-parallax-scale="0.55"');
    stage.every(1900, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('Inactive slides are shrunk and faded; the active one is at full size.');
    stage.button('Previous', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
