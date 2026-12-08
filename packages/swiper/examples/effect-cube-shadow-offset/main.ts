// Cube Shadow Offset And Scale: cubeEffect.shadowOffset and shadowScale place and size the floor shadow
import Swiper from 'swiper';
import { EffectCube } from 'swiper/modules';
import type { CubeEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-cube';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Move both sliders to lift the cube off its shadow." });

  // cubeEffect.shadowOffset (px) and cubeEffect.shadowScale (ratio) set where the shadow falls.
  const cfg: CubeEffectOptions = { shadow: true, slideShadows: true, shadowOffset: 40, shadowScale: 0.8 };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 320, 320), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectCube],
        effect: 'cube',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        speed: 800,
        cubeEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\ncubeEffect: ${JSON.stringify(cfg)}`);
    swiper.on('slideChange', show);
    show();
    return swiper;
  };

  let swiper = build(0);
  // Options are read when the effect is set up, so a changed option rebuilds the slider in place.
  const rebuild = (): void => {
    const at = swiper.activeIndex;
    swiper.destroy(true, true);
    swiper = build(at);
  };

  if (stage.preview) {
    stage.say("shadowOffset: 40, shadowScale: 0.8");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Shadow offset and scale: how far below, and how wide, the floor shadow is.");
    stage.slider("shadowOffset", {
      min: 0, max: 70, step: 5, value: 40,
      onInput: (v) => { cfg.shadowOffset = v; rebuild(); },
    });
    stage.slider("shadowScale", {
      min: 0.4, max: 1.2, step: 0.02, value: 0.8,
      onInput: (v) => { cfg.shadowScale = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
