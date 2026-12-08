// Vertical Cube: a cube that rolls up and down with direction: vertical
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
  const stage = createStage(el, ctx, { hint: "Drag up and down, or press Next." });

  let direction: 'horizontal' | 'vertical' = 'vertical';

  // direction: 'vertical' rolls the cube over its top edge.
  const cfg: CubeEffectOptions = { shadow: true, slideShadows: true, shadowOffset: 20, shadowScale: 0.94 };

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
        direction,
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
    stage.say("direction: 'vertical'");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Vertical cube: swipe up or down to roll the cube.");
    stage.select<'horizontal' | 'vertical'>("direction", {
      options: [{ value: 'horizontal', label: "horizontal" }, { value: 'vertical', label: "vertical" }],
      value: 'vertical',
      onChange: (v) => { direction = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
