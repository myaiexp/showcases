// Touch Events: touchStart, sliderFirstMove, sliderMove and touchEnd with the touch coordinates
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 16, hint: 'Press, drag and let go: the panel shows swiper.touches as it changes.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 4).tint}` }, `${i + 1}`)),
    ),
    h('div.trail'),
  ]);
  stage.root.append(swiperEl);
  const trail = swiperEl.querySelector<HTMLElement>('.trail')!;

  const swiper = stage.own(new Swiper(swiperEl, { spaceBetween: 10 }));
  let phase = 'idle';
  const show = (): void => {
    const t = swiper.touches;
    stage.info(`${phase}\ntouches.startX: ${Math.round(t.startX)}  currentX: ${Math.round(t.currentX)}  diff: ${Math.round(t.diff)}`);
    stage.say(stage.preview ? `${phase}  diff ${Math.round(t.diff)}` : `last event: ${phase}`);
    trail.style.width = `${Math.abs(t.diff)}px`;
    trail.style.transform = t.diff < 0 ? 'scaleX(-1)' : '';
  };
  swiper.on('touchStart', () => ((phase = 'touchStart'), show()));
  swiper.on('sliderFirstMove', () => ((phase = 'sliderFirstMove'), show()));
  swiper.on('sliderMove', () => ((phase = 'sliderMove'), show()));
  swiper.on('touchEnd', () => ((phase = 'touchEnd'), show()));
  swiper.on('tap', () => ((phase = 'tap'), show()));
  show();

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await ghost.drag(-120, 0, { ms: 900, hold: 300 });
        await stage.wait(900);
        await ghost.drag(120, 0, { ms: 900, hold: 300 });
        await stage.wait(900);
      }
    });
  }

  return stage.dispose;
};

export default mount;
