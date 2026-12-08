// Translate To: animate the wrapper to any pixel offset, between slide positions
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, padding: 16, hint: 'translateTo goes to any offset, even halfway between slides.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { slidesPerView: 3, spaceBetween: 10 }));

  // Translate values are negative: minTranslate() is the start, maxTranslate() the end.
  const go = (fraction: number): void => {
    const target = swiper.minTranslate() + (swiper.maxTranslate() - swiper.minTranslate()) * fraction;
    swiper.translateTo(target, 900, true, true);
    stage.info(`translateTo(${Math.round(target)}, 900)  ·  minTranslate: ${swiper.minTranslate()}  ·  maxTranslate: ${Math.round(swiper.maxTranslate())}`);
  };
  go(0);

  if (stage.preview) {
    stage.every(1400, (i) => go([0.37, 0.81, 0.12, 1, 0.55, 0][i % 6]!));
    stage.say('translateTo(px, speed)');
  } else {
    stage.say('The slider stops exactly where it is sent; a drag snaps it back to slides.');
    stage.slider('fraction of the way', { min: 0, max: 1, step: 0.01, value: 0, onInput: go });
  }

  return stage.dispose;
};

export default mount;
