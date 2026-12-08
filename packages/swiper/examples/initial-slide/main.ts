// Initial Slide: start on any slide, here the fourth, with runCallbacksOnInit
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
  const stage = createStage(el, ctx, { height: 260, padding: 14, hint: 'Pick a start slide: the slider is rebuilt and opens there.' });

  // The colour sits on a child: destroy(true, true) strips each slide's own style attribute.
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(7).map((i) => h('div.swiper-slide', [h('div.tile', { style: `background:${scene(i).tint}` }, `${i + 1}`)])),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const log: string[] = [];
  let swiper: Swiper | null = null;
  const build = (initialSlide: number): void => {
    swiper?.destroy(true, true);
    log.length = 0;
    swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [Pagination],
        initialSlide,
        slidesPerView: 1.6,
        centeredSlides: true,
        spaceBetween: 10,
        pagination: { el: '.swiper-pagination' },
        // With a non-zero initialSlide, the start-up transition events fire during init.
        runCallbacksOnInit: true,
        on: {
          slideChange: () => log.push('slideChange'),
          slideChangeTransitionEnd: () => log.push('slideChangeTransitionEnd'),
          init: () => log.push('init'),
        },
      }),
    );
    stage.info(`initialSlide: ${initialSlide}  ·  activeIndex: ${swiper.activeIndex}\nevents during init: ${log.join(', ')}`);
    stage.say(stage.preview ? `initialSlide: ${initialSlide}` : `Opened on slide ${initialSlide + 1} with no visible transition.`);
  };
  build(3);

  if (stage.preview) {
    stage.every(1500, (i) => build([0, 6, 2, 3][i % 4]!));
  } else {
    stage.select('initialSlide', { options: range(7).map((i) => ({ value: i, label: String(i) })), value: 3, onChange: build });
  }

  return stage.dispose;
};

export default mount;
