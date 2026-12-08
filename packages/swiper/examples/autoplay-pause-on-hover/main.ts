// PauseOnMouseEnter holds the slide while the pointer is over it
import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Move the mouse over the slider and keep it still: autoplay holds until you leave." });
  const badge = h('div.badge', 'running');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, badge);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      autoplay: { delay: stage.preview ? 1400 : 2200, pauseOnMouseEnter: true },
    }),
  );

  const setState = (inside: boolean): void => {
    badge.textContent = inside ? 'paused: pointer inside' : 'running';
    badge.classList.toggle('held', inside);
    stage.info(`pointer inside: ${inside}  ·  autoplay.running: ${swiper.autoplay.running}  ·  autoplay.paused: ${swiper.autoplay.paused}`);
  };
  swiperEl.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && setState(true), { signal: stage.signal });
  swiperEl.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && setState(false), { signal: stage.signal });
  setState(false);

  if (stage.preview) {
    stage.say('pauseOnMouseEnter: true');
    // Cards take no pointer, so a scripted mouse enters and leaves (Swiper listens for pointerenter).
    const move = (type: 'pointerenter' | 'pointerleave'): void => {
      swiperEl.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse' }));
    };
    stage.play(async () => {
      for (;;) {
        await stage.wait(2000);
        move('pointerenter');
        await stage.wait(2400);
        move('pointerleave');
      }
    });
  } else {
    stage.say('Hold the pointer over the slider: the countdown freezes, and resumes with the time that was left.');
  }

  return stage.dispose;
};

export default mount;
