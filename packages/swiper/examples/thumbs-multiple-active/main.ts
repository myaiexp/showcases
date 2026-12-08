// MultipleActiveThumbs lights every visible slide's thumbnail
import Swiper from 'swiper';
import { FreeMode, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNT = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Toggle multipleActiveThumbs and compare the outlined thumbnails with the visible slides." });
  const thumbsEl = h('div.swiper.strip', [
    h('div.swiper-wrapper', range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i, 160, 100), alt: scene(i).title })]))),
  ]);
  const mainEl = h('div.swiper.main', [
    h('div.swiper-wrapper', range(COUNT).map((i) => h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}`)]))),
  ]);
  stage.root.append(mainEl, thumbsEl);

  const create = (multi: boolean): { thumbs: Swiper; main: Swiper } => {
    const thumbs = stage.own(
      new Swiper(thumbsEl, { modules: [FreeMode], slidesPerView: COUNT, spaceBetween: 4, freeMode: true, watchSlidesProgress: true }),
    );
    const main = stage.own(
      new Swiper(mainEl, {
        modules: [Thumbs],
        slidesPerView: stage.preview ? 2 : 3,
        spaceBetween: 8,
        thumbs: { swiper: thumbs, multipleActiveThumbs: multi },
      }),
    );
    const report = (): void => {
      const lit = thumbs.slides.flatMap((s, i) => (s.classList.contains('swiper-slide-thumb-active') ? [i + 1] : []));
      stage.info(`multipleActiveThumbs: ${multi}  ·  main.activeIndex: ${main.activeIndex}  ·  active thumbnails: ${lit.join(', ')}`);
    };
    main.on('slideChange', report);
    report();
    return { thumbs, main };
  };
  let pair = create(true);

  if (stage.preview) {
    stage.say('thumbs: { multipleActiveThumbs: true }');
    stage.every(1500, () => (pair.main.isEnd ? pair.main.slideTo(0) : pair.main.slideNext()));
  } else {
    stage.say('With several slides on screen, every one of them can have its thumbnail marked.');
    stage.toggle('multipleActiveThumbs', {
      checked: true,
      onChange: (on) => {
        pair.main.destroy(true, true);
        pair.thumbs.destroy(true, true);
        pair = create(on);
      },
    });
    stage.button('Next', { onClick: () => pair.main.slideNext() });
  }

  return stage.dispose;
};

export default mount;
