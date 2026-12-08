// Free Mode Momentum: momentumRatio and momentumVelocityRatio shape the glide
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
  const stage = createStage(el, ctx, { hint: "Flick the row hard, then change the ratios and flick again." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(20).map(tile))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [FreeMode],
      slidesPerView: 'auto',
      spaceBetween: 10,
      grabCursor: true,
      freeMode: { enabled: true, momentum: true, momentumRatio: 1, momentumVelocityRatio: 1 },
    }),
  );

  const report = (): void => stage.info(`translate: ${Math.round(swiper.translate)} px  ·  progress: ${swiper.progress.toFixed(3)}`);
  swiper.on('setTranslate', report);
  report();

  if (stage.preview) {
    stage.say('freeMode: { momentumRatio: 1 }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await stage.wait(1200);
        await ghost.drag(-170, 0, { ms: 150 });
        await stage.wait(2400);
        await ghost.drag(-170, 0, { ms: 150 });
        await stage.wait(2400);
        await ghost.drag(380, 0, { ms: 200 });
      }
    });
  } else {
    stage.say('A bigger ratio throws the row further; 0 stops it dead where you let go.');
    const tune = (patch: object): void => {
      Object.assign(swiper.params.freeMode as object, patch);
    };
    stage.slider('momentumRatio', { min: 0, max: 3, step: 0.1, value: 1, onInput: (v) => tune({ momentumRatio: v }) });
    stage.slider('momentumVelocityRatio', { min: 0, max: 3, step: 0.1, value: 1, onInput: (v) => tune({ momentumVelocityRatio: v }) });
    stage.toggle('momentum', { checked: true, onChange: (on) => tune({ momentum: on }) });
  }

  return stage.dispose;
};

export default mount;
