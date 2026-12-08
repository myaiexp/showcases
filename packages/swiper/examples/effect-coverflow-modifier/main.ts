// Coverflow Modifier As A Function: coverflowEffect.modifier given as a number or a curve function
import Swiper from 'swiper';
import { EffectCoverflow } from 'swiper/modules';
import type { CoverflowEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Pick a curve: each function gets the slide offset and returns a multiplier." });

  const curves: Record<string, number | ((offset: number) => number)> = {
    linear: 1,
    double: 2,
    'square root': (x) => Math.sign(x) * Math.sqrt(Math.abs(x)),
    'only the neighbours': (x) => Math.max(-1, Math.min(1, x)),
    wave: (x) => Math.sin(x * 1.4) * 1.6,
  };

  // coverflowEffect.modifier: a number multiplies the offset; a function maps offset to multiplier.
  const cfg: CoverflowEffectOptions = { rotate: 50, stretch: 0, depth: 100, modifier: (x) => Math.sign(x) * Math.sqrt(Math.abs(x)), slideShadows: true };

  const build = (initial: number): Swiper => {
    const slides = range(7).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 420, 300), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectCoverflow],
        effect: 'coverflow',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        centeredSlides: true,
        slidesPerView: 'auto',
        coverflowEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\ncoverflowEffect: ${JSON.stringify({ ...cfg, modifier: String(cfg.modifier) })}`);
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
    stage.say("modifier: (x) => sqrt(x)");
    stage.every(1700, () => swiper.slideNext());
  } else {
    stage.say("Modifier: a function turns each slide's offset into the multiplier for rotate, depth and stretch.");
    stage.select<string>("modifier", {
      options: [{ value: 'linear', label: "linear (1)" }, { value: 'double', label: "double (2)" }, { value: 'square root', label: "square root fn" }, { value: 'only the neighbours', label: "clamp fn" }, { value: 'wave', label: "wave fn" }],
      value: 'square root',
      onChange: (v) => { cfg.modifier = curves[v] ?? 1; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
