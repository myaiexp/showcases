// Text layers that lag behind the slide by different amounts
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
    h('div.title', { 'data-swiper-parallax': -300 }, scene(i).title),
    h('div.sub', { 'data-swiper-parallax': -200 }, scene(i).place),
    h('div.text', { 'data-swiper-parallax': -100, 'data-swiper-parallax-duration': 1200 }, 'This line takes 1200 ms to follow.'),
  ]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag slowly and see title, subtitle and text separate." });
  const swiperEl = h('div.swiper', [
    h('img.parallax-bg', { src: picture(11, 960, 400), alt: '', 'data-swiper-parallax': '-20%' }),
    h('div.swiper-wrapper', range(5).map(slide)),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Parallax, Pagination],
      parallax: true,
      speed: 800,
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );

  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex}  ·  title -300, subtitle -200, text -100 (duration 1200 ms)`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('data-swiper-parallax="-300"');
    stage.every(2100, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('The larger the offset, the further a layer lags behind its slide.');
    stage.button('Previous', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
