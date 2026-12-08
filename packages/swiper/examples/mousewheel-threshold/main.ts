// ThresholdDelta and thresholdTime filter weak wheel events
import Swiper from 'swiper';
import { Mousewheel } from 'swiper/modules';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}. ${scene(i).title}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Scroll gently, then firmly: with a threshold only the firm scroll moves a slide." });
  const badge = h('div.badge', 'wheel to start');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(8).map(slide))]);
  stage.root.append(swiperEl, badge);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Mousewheel],
      loop: true,
      speed: 400,
      mousewheel: { enabled: true, thresholdDelta: 40, thresholdTime: 300 },
    }),
  );

  let events = 0;
  swiperEl.addEventListener(
    'wheel',
    (e) => {
      events += 1;
      badge.textContent = `wheel ${Math.abs(Math.round(e.deltaY || e.deltaX))}`;
      const p = swiper.params.mousewheel as { thresholdDelta: number | null; thresholdTime: number | null };
      stage.info(`wheel events: ${events}  ·  thresholdDelta: ${p.thresholdDelta}  ·  thresholdTime: ${p.thresholdTime} ms  ·  realIndex: ${swiper.realIndex}`);
    },
    { signal: stage.signal },
  );

  if (stage.preview) {
    stage.say('mousewheel: { thresholdDelta: 40 }');
    stage.play(async () => {
      for (;;) {
        await stage.wait(1400);
        swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: 10, bubbles: true, cancelable: true }));
        await stage.wait(1400);
        swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }));
      }
    });
  } else {
    stage.say('A weak tick (delta under the threshold) is ignored; a firm one changes the slide.');
    stage.info('no wheel events yet');
    const tune = (patch: object): void => {
      Object.assign(swiper.params.mousewheel as object, patch);
    };
    stage.slider('thresholdDelta', { min: 0, max: 120, step: 5, value: 40, onInput: (v) => tune({ thresholdDelta: v || null }) });
    stage.slider('thresholdTime (ms)', { min: 0, max: 1000, step: 50, value: 300, onInput: (v) => tune({ thresholdTime: v || null }) });
  }

  return stage.dispose;
};

export default mount;
