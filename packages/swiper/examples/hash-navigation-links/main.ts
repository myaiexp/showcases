// Hash Navigation Links: data-hash slides, a live URL hash and links that move the slider
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { swiperFrame } from '../../shared/frame.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['glacier', 'dunes', 'city', 'aurora', 'sea', 'pines'];
const CSS = `.swiper{width:100%;height:100%}.swiper-slide{position:relative;overflow:hidden}
.swiper-slide img{display:block;width:100%;height:100%;object-fit:cover}
.cap{position:absolute;left:12px;top:10px;padding:2px 10px;border-radius:10px;background:rgba(0,0,0,.6);font:12px ui-monospace,monospace}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Slide, then look at the URL hash. Use a link below, or the browser Back button: the slider follows.' });
  // Hash Navigation rewrites location.hash, which this gallery routes on: so the slider lives in an iframe page.
  const frame = await swiperFrame(stage, { css: CSS });
  const { doc, win } = frame;

  const slides = NAMES.map((name, i) =>
    frame.h('div.swiper-slide', { 'data-hash': name }, [
      frame.h('img', { src: picture(i, 520, 340), alt: scene(i).title }),
      frame.h('div.cap', `data-hash="${name}"`),
    ]),
  );
  const pagination = frame.h('div.swiper-pagination');
  const swiperEl = frame.h('div.swiper', [frame.h('div.swiper-wrapper', slides), pagination]);
  doc.body.append(swiperEl);

  const swiper = stage.own(
    new frame.Swiper(swiperEl, {
      // watchState: also follow the hash when it changes from outside (links, Back).
      // Cards replace the iframe's URL instead of adding history entries to the gallery tab.
      hashNavigation: { watchState: true, replaceState: stage.preview },
      pagination: { el: pagination, clickable: true },
      grabCursor: true,
    }),
  );

  const show = (): void => {
    stage.info(`iframe location.hash: ${win.location.hash || '(none)'}\nactive slide: ${swiper.activeIndex}  ·  data-hash: ${NAMES[swiper.activeIndex]}`);
    if (stage.preview) stage.say(`hashNavigation  ${win.location.hash || '#'}`);
  };
  swiper.on('hashSet', show);
  swiper.on('hashChange', show);
  swiper.on('slideChange', show);
  win.addEventListener('hashchange', show, { signal: stage.signal });
  show();

  if (stage.preview) {
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say('Hash Navigation: every slide has a data-hash, and the hash in the URL always names the active one.');
    for (const name of NAMES) {
      stage.button(`#${name}`, { onClick: () => (win.location.hash = name) });
    }
  }

  return stage.dispose;
};

export default mount;
