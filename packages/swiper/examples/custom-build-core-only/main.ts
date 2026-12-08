// Custom Build Core Only: Swiper with no modules, the smallest install
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only core CSS and core JS are loaded. Pagination and navigation are modules, so those options do nothing.' });

  let passModuleOptions = true;

  const build = (): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 420, 280), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const pagination = h('div.swiper-pagination');
    const prev = h('div.swiper-button-prev');
    const next = h('div.swiper-button-next');
    const swiperEl = h('div.swiper', [
      h('div.swiper-wrapper', slides),
      pagination,
      prev,
      next,
    ]);
    stage.root.replaceChildren(swiperEl);
    // No `modules` array: this is `import Swiper from 'swiper'` and nothing else.
    const swiper = stage.own(
      new Swiper(swiperEl, {
        slidesPerView: stage.preview ? 1.4 : 2.2,
        spaceBetween: 12,
        grabCursor: true,
        rewind: true,
        ...(passModuleOptions && {
          pagination: { el: pagination, clickable: true },
          navigation: { nextEl: next, prevEl: prev },
        }),
      }),
    );
    const show = (): void =>
      stage.info(`modules passed: none\nswiper.pagination: ${String(swiper.pagination)}  ·  swiper.navigation: ${String(swiper.navigation)}\nswiper.params.pagination: ${JSON.stringify(swiper.params.pagination)}  ·  activeIndex: ${swiper.activeIndex}`);
    swiper.on('slideChange', show);
    show();
    return swiper;
  };

  let swiper = build();

  if (stage.preview) {
    stage.say("import Swiper from 'swiper'  (no modules)");
    stage.every(1800, () => swiper.slideNext());
  } else {
    stage.say('Core only: layout, touch and the API work; every extra feature needs its module.');
    stage.toggle('pass pagination + navigation options', {
      checked: passModuleOptions,
      onChange: (v) => {
        passModuleOptions = v;
        swiper.destroy(true, true);
        swiper = build();
      },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
