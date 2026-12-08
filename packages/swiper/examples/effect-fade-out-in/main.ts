// Fade Out Then In: fade mode "out-in": the old slide leaves before the new one arrives
import Swiper from 'swiper';
import { EffectFade } from 'swiper/modules';
import type { FadeEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-fade';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Press Next and watch the picture clear completely before the next arrives." });

  let speed = 1200;

  // fadeEffect.mode: 'out-in' splits the transition: first half fades out, second half fades in.
  const cfg: FadeEffectOptions = { mode: 'out-in' };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 560, 380), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectFade],
        effect: 'fade',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        speed,
        fadeEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\nfadeEffect: ${JSON.stringify(cfg)}`);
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
    stage.say("fadeEffect: { mode: 'out-in' }");
    stage.every(2600, () => swiper.slideNext());
  } else {
    stage.say("Out-in: the slide fades out fully, then the next fades in.");
    stage.slider("speed (ms)", {
      min: 300, max: 2400, step: 100, value: 1200,
      onInput: (v) => { speed = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
