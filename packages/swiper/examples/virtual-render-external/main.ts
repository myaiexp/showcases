// Virtual renderExternal: Swiper reports the window, your code draws the slides
import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import type { VirtualData } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/virtual';
import type { Mount } from '@/types.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Drag: renderExternal fires with { from, to, offset, slides } whenever the window moves.' });

  const labels = Array.from({ length: 2000 }, (_, i) => `Item ${i + 1}`);
  let calls = 0;
  let last = { from: 0, to: 0, offset: 0 };

  const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Virtual],
      slidesPerView: stage.preview ? 2 : 3,
      spaceBetween: 12,
      grabCursor: true,
      virtual: {
        slides: labels,
        // Swiper does not touch the DOM here: we draw the slides and position them with `offset`.
        renderExternal(this: Swiper, data: VirtualData) {
          calls += 1;
          last = { from: data.from, to: data.to, offset: Math.round(data.offset) };
          const side = this.isHorizontal() ? 'left' : 'top';
          const slides = (data.slides as string[]).map((label, i) =>
            h('div.swiper-slide', { 'data-swiper-slide-index': data.from + i, style: `${side}:${data.offset}px` }, [
              h('b', label),
              h('span', `index ${data.from + i}`),
            ]),
          );
          this.slidesEl.replaceChildren(...slides);
        },
      },
    }),
  );

  const report = (): void => {
    stage.info(`renderExternal calls: ${calls}  ·  from: ${last.from}  ·  to: ${last.to}  ·  offset: ${last.offset}px`);
    if (stage.preview) stage.say(`renderExternal: from ${last.from} to ${last.to}`);
  };
  swiper.on('virtualUpdate', report);
  report();

  if (stage.preview) {
    stage.every(1000, () => swiper.slideTo(swiper.activeIndex + 3, 500));
  } else {
    stage.say('renderExternal: Swiper says which slides are needed; this code builds them itself.');
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Jump +100', { onClick: () => swiper.slideTo(swiper.activeIndex + 100, 0) });
  }

  return stage.dispose;
};

export default mount;
