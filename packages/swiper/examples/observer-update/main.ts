// Observer Update: update() after DOM changes, or let observer: true do it for you
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 12, hint: 'Add a slide to each row by plain DOM append: only the observed row notices.' });

  const rows = [false, true].map((observer) => {
    const swiperEl = h('div.swiper', [
      h('div.swiper-wrapper', [0, 1].map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`))),
      h('div.swiper-pagination'),
      h('div.tag', `observer: ${observer}`),
    ]);
    stage.root.append(swiperEl);
    // observer: true watches the slider with a MutationObserver and calls update() itself.
    const swiper = stage.own(
      new Swiper(swiperEl, { modules: [Pagination], observer, slidesPerView: 2.5, spaceBetween: 8, pagination: { el: '.swiper-pagination' } }),
    );
    swiper.on('observerUpdate', () => stage.info(`observerUpdate on the observed row  ·  slides: ${swiper.slides.length}`));
    return swiper;
  });

  const add = (): void => {
    for (const swiper of rows) {
      const n = swiper.wrapperEl.children.length;
      swiper.wrapperEl.append(h('div.swiper-slide', { style: `background:${scene(n).tint}` }, `${n + 1}`));
    }
    stage.info(`appended slide ${rows[0]!.wrapperEl.children.length}  ·  unobserved row still counts ${rows[0]!.slides.length} slides`);
  };

  if (stage.preview) {
    stage.every(1300, (i) => {
      if (i % 5 === 4) {
        rows.forEach((s) => {
          s.wrapperEl.replaceChildren(...[0, 1].map((k) => h('div.swiper-slide', { style: `background:${scene(k).tint}` }, `${k + 1}`)));
          s.update();
        });
      } else add();
      rows[1]!.slideTo(rows[1]!.slides.length - 1);
    });
    stage.say('observer: true');
  } else {
    stage.say('Without observer, call update() after changing the slides yourself.');
    stage.button('Append a slide to both', { onClick: add });
    stage.button('update() the top row', { onClick: () => rows[0]!.update() });
  }

  return stage.dispose;
};

export default mount;
