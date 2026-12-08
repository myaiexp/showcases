// Parallax Hero: a wide background drifts slower than the slides while titles slide in layers
import Swiper from 'swiper';
import { Autoplay, Navigation, Pagination, Parallax } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SLIDES = [0, 3, 9, 11];
const BLURBS = [
  'Still water and the first light over the ridge.',
  'Green curtains moving over a frozen lake.',
  'Thin air, hard snow, nothing between you and the sky.',
  'Far from every city light, the sky fills up.',
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, hint: 'Swipe slowly and watch the layers move at different speeds.' });

  // A direct child of .swiper moves with the whole slider's progress: here, the background.
  // data-swiper-parallax on slide children moves them with that slide's own progress.
  const swiperEl = h('div.swiper', [
    h('div.parallax-bg', { 'data-swiper-parallax': '-23%' }),
    h(
      'div.swiper-wrapper',
      range(SLIDES.length).map((i) =>
        h('div.swiper-slide', [
          h('div.kicker', { 'data-swiper-parallax': '-500', 'data-swiper-parallax-opacity': '0' }, `0${i + 1} / 0${SLIDES.length}`),
          h('div.title', { 'data-swiper-parallax': '-300' }, scene(SLIDES[i]!).title),
          h('div.subtitle', { 'data-swiper-parallax': '-200' }, scene(SLIDES[i]!).place),
          h('p.text', { 'data-swiper-parallax': '-100', 'data-swiper-parallax-duration': '700' }, BLURBS[i]!),
        ]),
      ),
    ),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  // The background is one picture three times as wide as the slider, painted in code.
  const bg = swiperEl.querySelector<HTMLElement>('.parallax-bg')!;
  bg.style.backgroundImage = `url(${picture(3, 1200, 400)})`;

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Parallax, Navigation, Pagination, Autoplay],
      parallax: true,
      speed: 900,
      grabCursor: true,
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      autoplay: stage.preview ? { delay: 1800 } : false,
      rewind: true,
    }),
  );
  swiper.on('progress', (s) => stage.info(`progress: ${s.progress.toFixed(3)}`));
  stage.say(stage.preview ? 'parallax: true' : 'Parallax: background at -23%, title -300px, subtitle -200px, text -100px.');

  return stage.dispose;
};

export default mount;
