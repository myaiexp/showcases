// Progress Scrubber: setProgress drives the slider from a range input, progress reads it back
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Drag the scrubber, or swipe the slides and watch it follow.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(9).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  const scrub = h('input.scrub', { type: 'range', min: 0, max: 1000, value: 0 });
  stage.root.append(swiperEl, scrub);

  const swiper = stage.own(new Swiper(swiperEl, { slidesPerView: 2.4, spaceBetween: 10 }));

  // progress runs 0 → 1 from the first position to the last; setProgress(p, speed) goes there.
  swiper.on('progress', (_s, progress) => {
    scrub.value = String(Math.round(progress * 1000));
    stage.info(`progress: ${progress.toFixed(3)}  ·  translate: ${Math.round(swiper.translate)}px`);
  });
  scrub.addEventListener('input', () => swiper.setProgress(Number(scrub.value) / 1000, 0), { signal: stage.signal });
  scrub.addEventListener('change', () => swiper.slideToClosest(), { signal: stage.signal });

  if (stage.preview) {
    stage.frame((t) => swiper.setProgress(0.5 - 0.5 * Math.cos(t / 1500), 0));
    stage.say('setProgress(p)');
  } else {
    stage.say('On release, slideToClosest() snaps to the nearest slide.');
  }

  return stage.dispose;
};

export default mount;
