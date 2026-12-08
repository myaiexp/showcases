// Keyboard Arrow Keys: arrow keys move the slider, only while it is on screen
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
  const stage = createStage(el, ctx, { hint: "Click the page background, then press the left and right arrow keys." });
  const keys = h('div.keys', [h('kbd', '←'), h('kbd', '→')]);
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, keys);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Keyboard],
      // Keyboard listens on the whole document, so a card (many on a page) leaves it off.
      keyboard: { enabled: !stage.preview, onlyInViewport: true },
    }),
  );

  const flash = (i: 0 | 1): void => {
    const key = keys.children[i]!;
    key.classList.add('down');
    stage.after(220, () => key.classList.remove('down'));
  };
  swiper.on('keyPress', (_s, code) => {
    stage.info(`keyPress: ${code}  ·  activeIndex: ${swiper.activeIndex}  ·  keyboard.enabled: ${swiper.keyboard.enabled}`);
    if (code === 'ArrowLeft' || code === '37') flash(0);
    if (code === 'ArrowRight' || code === '39') flash(1);
  });
  stage.info(`keyboard.enabled: ${swiper.keyboard.enabled}  ·  press ← or →`);

  if (stage.preview) {
    stage.say('keyboard: { enabled: true }');
    stage.every(1400, (i) => {
      if (swiper.isEnd) swiper.slideTo(0);
      else swiper.slideNext();
      flash(swiper.isEnd || i % 6 === 5 ? 0 : 1);
    });
  } else {
    stage.say('Focus is not needed: the keys work anywhere on the page while the slider is in view.');
    stage.toggle('onlyInViewport', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.keyboard as object, { onlyInViewport: on });
      },
    });
    stage.toggle('keyboard enabled', {
      checked: true,
      onChange: (on) => (on ? swiper.keyboard.enable() : swiper.keyboard.disable()),
    });
  }

  return stage.dispose;
};

export default mount;
