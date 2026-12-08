// Swipe Thresholds: short flicks, long drags, longSwipesRatio and threshold
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 16, hint: 'Try a quick flick, then a slow drag a third of the way.' });

  // The colour sits on a child: destroy(true, true) strips each slide's own style attribute.
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', [h('div.tile', { style: `background:${scene(i).tint}` }, `${i + 1}`)])),
    ),
  ]);
  stage.root.append(swiperEl);

  let opts = { shortSwipes: true, longSwipes: true, longSwipesRatio: 0.5, threshold: 5 };
  let swiper: Swiper | null = null;
  const build = (): void => {
    swiper?.destroy(true, true);
    // A swipe under longSwipesMs is short: it changes slide on any distance past threshold.
    // A longer one changes slide only past longSwipesRatio of the slide width.
    swiper = stage.own(new Swiper(swiperEl, { spaceBetween: 12, longSwipesMs: 300, ...opts }));
    swiper.on('touchEnd', (s) =>
      stage.info(`${JSON.stringify(opts)}\nlast drag: ${Math.round(s.touches.diff)}px → activeIndex ${s.activeIndex}`),
    );
    swiper.on('slideChangeTransitionEnd', (s) => stage.info(`${JSON.stringify(opts)}\nactiveIndex: ${s.activeIndex}`));
    stage.info(JSON.stringify(opts));
  };
  build();

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        stage.say('short swipe: 40px in 120 ms → next');
        await ghost.drag(-40, 0, { ms: 120 });
        await stage.wait(1200);
        stage.say('long drag 30% → springs back');
        await ghost.drag(-80, 0, { ms: 700 });
        await stage.wait(1200);
        stage.say('long drag 60% → next');
        await ghost.drag(-160, 0, { ms: 700 });
        await stage.wait(1200);
        swiper!.slideTo(0, 600);
        await stage.wait(900);
      }
    });
  } else {
    stage.say('Short and long swipes are judged differently.');
    const set = (patch: Partial<typeof opts>): void => {
      opts = { ...opts, ...patch };
      build();
    };
    stage.toggle('shortSwipes', { checked: true, onChange: (v) => set({ shortSwipes: v }) });
    stage.toggle('longSwipes', { checked: true, onChange: (v) => set({ longSwipes: v }) });
    stage.slider('longSwipesRatio', { min: 0.1, max: 0.9, step: 0.05, value: 0.5, onInput: (v) => set({ longSwipesRatio: v }) });
    stage.slider('threshold', { min: 0, max: 80, step: 5, value: 5, onInput: (v) => set({ threshold: v }) });
  }

  return stage.dispose;
};

export default mount;
