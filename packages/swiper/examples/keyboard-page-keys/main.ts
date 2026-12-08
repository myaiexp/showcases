// PageUp and PageDown, and the speed of keyboard moves
import Swiper from 'swiper';
import { Keyboard } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/keyboard';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Press ↑ ↓ or PageUp PageDown while the slider is on screen, then change the speed." });
  const keys = h('div.keys', [h('kbd', 'PgUp'), h('kbd', 'PgDn')]);
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, keys);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Keyboard],
      direction: 'vertical',
      keyboard: { enabled: !stage.preview, pageUpDown: true, speed: 900 },
    }),
  );

  const flash = (i: 0 | 1): void => {
    const key = keys.children[i]!;
    key.classList.add('down');
    stage.after(260, () => key.classList.remove('down'));
  };
  swiper.on('keyPress', (_s, code) => {
    stage.info(`keyPress: ${code}  ·  activeIndex: ${swiper.activeIndex}`);
    if (code === 'PageUp') flash(0);
    if (code === 'PageDown') flash(1);
  });
  stage.info('press ↑ ↓ PageUp PageDown');

  if (stage.preview) {
    stage.say('keyboard: { pageUpDown: true, speed: 900 }');
    stage.every(1700, () => {
      if (swiper.isEnd) swiper.slideTo(0, 900);
      else swiper.slideNext(900);
      flash(1);
    });
  } else {
    stage.say('speed only applies to key presses; dragging keeps the slider\'s own speed.');
    stage.toggle('pageUpDown', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.keyboard as object, { pageUpDown: on });
      },
    });
    stage.slider('speed (ms)', {
      min: 100,
      max: 1500,
      step: 50,
      value: 900,
      onInput: (v) => {
        Object.assign(swiper.params.keyboard as object, { speed: v });
      },
    });
  }

  return stage.dispose;
};

export default mount;
