// A vertical scrollbar with a fixed-size thumb
import Swiper from 'swiper';
import { Scrollbar } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/scrollbar';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the thumb up and down, then change dragSize." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(10).map(tile)), h('div.swiper-scrollbar')]);
  stage.root.append(swiperEl);

  const create = (dragSize: 'auto' | number): Swiper => {
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [Scrollbar],
        direction: 'vertical',
        slidesPerView: 2,
        spaceBetween: 10,
        scrollbar: { el: '.swiper-scrollbar', draggable: true, dragSize },
      }),
    );
    const report = (): void => stage.info(`dragSize: ${dragSize}  ·  thumb: ${sw.scrollbar.dragEl.style.height}  ·  progress: ${sw.progress.toFixed(3)}`);
    sw.on('progress', report);
    report();
    return sw;
  };
  let swiper = create('auto');

  if (stage.preview) {
    stage.say("direction: 'vertical'");
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await stage.wait(900);
        await ghost.drag(0, -110, { ms: 400, x: 110 });
        await stage.wait(900);
        await ghost.drag(0, -110, { ms: 400, x: 110 });
        await stage.wait(900);
        await ghost.drag(0, 220, { ms: 500, x: 110 });
      }
    });
  } else {
    stage.say("'auto' sizes the thumb to the visible share of the slides; a number pins it.");
    stage.select<'auto' | number>('dragSize', {
      options: [
        { value: 'auto', label: 'auto' },
        { value: 30, label: '30 px' },
        { value: 80, label: '80 px' },
      ],
      value: 'auto',
      onChange: (v) => {
        swiper.destroy(true, true);
        swiper = create(v);
      },
    });
  }

  return stage.dispose;
};

export default mount;
