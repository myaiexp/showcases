// ForceToAxis ignores wheel movement across the slide axis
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
  const stage = createStage(el, ctx, { hint: "Use the vertical wheel over the slider, then shift-wheel or a sideways trackpad swipe, with forceToAxis on." });
  const badge = h('div.badge', 'wheel to start');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, badge);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Mousewheel],
      loop: true,
      speed: 500,
      mousewheel: { enabled: true, forceToAxis: true },
    }),
  );

  let events = 0;
  let kept = 0;
  // Registered after Swiper's own wheel listener on the same element, so defaultPrevented is already decided.
  swiperEl.addEventListener(
    'wheel',
    (e) => {
      events += 1;
      if (e.defaultPrevented) kept += 1;
      const axis = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? 'horizontal' : 'vertical';
      badge.textContent = `${axis} wheel: ${e.defaultPrevented ? 'taken by the slider' : 'ignored, page may scroll'}`;
      stage.info(`wheel events: ${events}  ·  taken by the slider: ${kept}  ·  realIndex: ${swiper.realIndex}`);
    },
    { signal: stage.signal },
  );

  if (stage.preview) {
    stage.say('mousewheel: { forceToAxis: true }');
    stage.play(async () => {
      for (;;) {
        await stage.wait(1300);
        swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }));
        await stage.wait(1300);
        swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaX: 100, bubbles: true, cancelable: true }));
      }
    });
  } else {
    stage.say('With forceToAxis on, the vertical wheel passes through to the page and only sideways movement slides.');
    stage.info('no wheel events yet');
    stage.toggle('forceToAxis', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.mousewheel as object, { forceToAxis: on });
      },
    });
  }

  return stage.dispose;
};

export default mount;
