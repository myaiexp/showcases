// Fade Between Text Slides: fade modes compared on slides that hold text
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
  const stage = createStage(el, ctx, { hint: "Press Next in each mode and watch whether the two headlines overlap." });

  // fadeEffect.mode: pick the mode that suits slides with text on them.
  const cfg: FadeEffectOptions = { mode: 'out-in' };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide.tx', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).place)]),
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
        speed: 1000,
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
    stage.every(2400, () => swiper.slideNext());
  } else {
    stage.say("Text slides: out-in keeps two headlines from overlapping.");
    stage.select<'default' | 'cross-fade' | 'out-in'>("mode", {
      options: [{ value: 'default', label: "default" }, { value: 'cross-fade', label: "cross-fade" }, { value: 'out-in', label: "out-in" }],
      value: 'out-in',
      onChange: (v) => { cfg.mode = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
