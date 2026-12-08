// Custom Build Pick Modules: only the modules in the modules array are installed
import Swiper from 'swiper';
import { Autoplay, Navigation, Pagination, Scrollbar } from 'swiper/modules';
import type { SwiperModule } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const ALL = { Navigation, Pagination, Scrollbar, Autoplay };
type Pick = keyof typeof ALL;
const ORDER: Pick[] = ['Navigation', 'Pagination', 'Scrollbar', 'Autoplay'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Tick modules: each one adds its feature to a slider that was plain before.' });

  const picked = new Set<Pick>(stage.preview ? ['Pagination'] : ['Pagination', 'Navigation']);

  const build = (): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i + 2, 420, 280), alt: scene(i + 2).title }), h('div.label', scene(i + 2).title)]),
    );
    const pagination = h('div.swiper-pagination');
    const prev = h('div.swiper-button-prev');
    const next = h('div.swiper-button-next');
    const scrollbar = h('div.swiper-scrollbar');
    const swiperEl = h('div.swiper', [
      h('div.swiper-wrapper', slides),
      pagination,
      prev,
      next,
      scrollbar,
    ]);
    stage.root.replaceChildren(swiperEl);
    // The modules array is the whole "custom build": a module that is not listed here is not installed.
    const modules: SwiperModule[] = ORDER.filter((name) => picked.has(name)).map((name) => ALL[name]);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules,
        slidesPerView: stage.preview ? 1.4 : 2.2,
        spaceBetween: 12,
        grabCursor: true,
        rewind: true,
        // Options for modules that are not installed are simply ignored.
        pagination: { el: pagination, clickable: true },
        navigation: { nextEl: next, prevEl: prev },
        scrollbar: { el: scrollbar, draggable: true },
        autoplay: { delay: 1800, disableOnInteraction: false },
      }),
    );
    const names = ORDER.filter((name) => picked.has(name));
    stage.info(`modules: [${names.join(', ') || ''}]\nswiper.navigation: ${typeof swiper.navigation}  ·  pagination: ${typeof swiper.pagination}  ·  scrollbar: ${typeof swiper.scrollbar}  ·  autoplay: ${typeof swiper.autoplay}`);
    if (stage.preview) stage.say(`modules: [${names.join(', ')}]`);
    return swiper;
  };

  let swiper = build();
  const rebuild = (): void => {
    swiper.destroy(true, true);
    swiper = build();
  };

  if (stage.preview) {
    // Cards cannot be clicked, so the card installs one more module every few seconds.
    const steps: Pick[][] = [['Pagination'], ['Pagination', 'Navigation'], ['Pagination', 'Navigation', 'Scrollbar'], ['Pagination', 'Autoplay']];
    stage.every(2600, (i) => {
      picked.clear();
      for (const name of steps[(i + 1) % steps.length]!) picked.add(name);
      rebuild();
    });
  } else {
    stage.say('Picking modules: import only what you use from swiper/modules and list it in modules.');
    for (const name of ORDER) {
      stage.toggle(name, {
        checked: picked.has(name),
        onChange: (on) => {
          if (on) picked.add(name);
          else picked.delete(name);
          rebuild();
        },
      });
    }
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
