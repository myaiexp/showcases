// Free Mode Bounce: momentumBounce lets a fast flick overshoot the end
import Swiper from 'swiper';
import { FreeMode } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('b.num', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Flick hard towards the end of the row, with bounce on and off." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(8).map(tile))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [FreeMode],
      slidesPerView: 'auto',
      spaceBetween: 10,
      grabCursor: true,
      freeMode: { enabled: true, momentumBounce: true, momentumBounceRatio: 1 },
    }),
  );

  const report = (): void =>
    stage.info(`progress: ${swiper.progress.toFixed(3)}  ·  isEnd: ${swiper.isEnd}  ·  translate: ${Math.round(swiper.translate)} px`);
  swiper.on('setTranslate', report);
  report();

  if (stage.preview) {
    stage.say('freeMode: { momentumBounce: true }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await stage.wait(1500);
        await ghost.drag(-420, 0, { ms: 130 });
        await stage.wait(2800);
        await ghost.drag(420, 0, { ms: 130 });
      }
    });
  } else {
    stage.say('Past the last slide the row overshoots by a share of its speed and eases back.');
    const tune = (patch: object): void => {
      Object.assign(swiper.params.freeMode as object, patch);
    };
    stage.toggle('momentumBounce', { checked: true, onChange: (on) => tune({ momentumBounce: on }) });
    stage.slider('momentumBounceRatio', { min: 0, max: 5, step: 0.1, value: 1, onInput: (v) => tune({ momentumBounceRatio: v }) });
  }

  return stage.dispose;
};

export default mount;
