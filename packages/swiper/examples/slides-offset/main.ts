// Slides Offset: extra space before the first slide and after the last one
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Drag to either end: the offsets hold the first and last slide away from the edge.' });

  // The colour sits on a child: destroy(true, true) strips each slide's own style attribute.
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', [h('div.tile', { style: `background:${scene(i).tint}` }, `${i + 1}`)])),
    ),
  ]);
  stage.root.append(swiperEl, h('div.mark.before'), h('div.mark.after'));

  let swiper: Swiper | null = null;
  let before = 60;
  let after = 120;
  const build = (): void => {
    swiper?.destroy(true, true);
    swiper = stage.own(
      new Swiper(swiperEl, { slidesPerView: 2.5, spaceBetween: 10, slidesOffsetBefore: before, slidesOffsetAfter: after }),
    );
    (stage.root.querySelector('.before') as HTMLElement).style.width = `${before}px`;
    (stage.root.querySelector('.after') as HTMLElement).style.width = `${after}px`;
    stage.info(`slidesOffsetBefore: ${before}  ·  slidesOffsetAfter: ${after}`);
  };
  build();

  if (stage.preview) {
    stage.every(1600, () => (swiper!.isEnd ? swiper!.slideTo(0, 900) : swiper!.slideTo(swiper!.slides.length - 1, 900)));
    stage.say('slidesOffsetBefore / After');
  } else {
    stage.say('The shaded strips show the offsets at the start and the end.');
    stage.slider('slidesOffsetBefore', { min: 0, max: 200, step: 10, value: before, onInput: (v) => ((before = v), build()) });
    stage.slider('slidesOffsetAfter', { min: 0, max: 200, step: 10, value: after, onInput: (v) => ((after = v), build()) });
  }

  return stage.dispose;
};

export default mount;
