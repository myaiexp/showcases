// History Root And Query: history.root, key and keepQuery decide what the slide URLs look like
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { swiperFrame } from '../../shared/frame.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['north', 'east', 'south', 'west', 'up', 'down'];
const CSS = `.swiper{width:100%;height:100%}.swiper-slide{position:relative;overflow:hidden}
.swiper-slide img{display:block;width:100%;height:100%;object-fit:cover}
.cap{position:absolute;left:12px;top:10px;padding:2px 10px;border-radius:10px;background:rgba(0,0,0,.6);font:12px ui-monospace,monospace}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Change key, root or keepQuery, then slide: the iframe path and query show what History writes.' });
  const frame = await swiperFrame(stage, { css: CSS });
  const { doc, win } = frame;
  // A query string on the page, to see whether keepQuery carries it along.
  win.history.replaceState(null, '', `${win.location.pathname}?ref=showcase`);

  // history.key: the segment before the slide name; root: the page root; keepQuery: keep ?ref=…
  const opts = { key: 'gallery', root: '/swiper-demo', keepQuery: true, replaceState: stage.preview };

  const build = (): InstanceType<typeof frame.Swiper> => {
    const slides = NAMES.map((name, i) =>
      frame.h('div.swiper-slide', { 'data-history': name }, [
        frame.h('img', { src: picture(i + 6, 520, 340), alt: scene(i + 6).title }),
        frame.h('div.cap', `data-history="${name}"`),
      ]),
    );
    const pagination = frame.h('div.swiper-pagination');
    const swiperEl = frame.h('div.swiper', [frame.h('div.swiper-wrapper', slides), pagination]);
    doc.body.replaceChildren(swiperEl);
    const swiper = stage.own(
      new frame.Swiper(swiperEl, {
        history: { ...opts },
        pagination: { el: pagination, clickable: true },
        grabCursor: true,
      }),
    );
    const show = (): void => {
      stage.info(`history: ${JSON.stringify({ key: opts.key, root: opts.root, keepQuery: opts.keepQuery })}\niframe URL: ${win.location.pathname}${win.location.search}`);
      if (stage.preview) stage.say(`root + key: ${win.location.pathname.slice(-24)}${win.location.search}`);
    };
    swiper.on('slideChange', show);
    swiper.on('transitionEnd', show);
    show();
    return swiper;
  };

  let swiper = build();
  const rebuild = (): void => {
    swiper.destroy(true, true);
    swiper = build();
  };

  if (stage.preview) {
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say('Root, key and query: the URL is root/key/slide, with the page query kept or dropped.');
    stage.select<string>('key', {
      options: [{ value: 'gallery', label: 'gallery' }, { value: 'slides', label: 'slides' }, { value: 'photos', label: 'photos' }],
      value: opts.key,
      onChange: (v) => { opts.key = v; rebuild(); },
    });
    stage.select<string>('root', {
      options: [{ value: '/swiper-demo', label: '/swiper-demo' }, { value: '/a/b', label: '/a/b' }],
      value: opts.root,
      onChange: (v) => { opts.root = v; rebuild(); },
    });
    stage.toggle('keepQuery', { checked: opts.keepQuery, onChange: (v) => { opts.keepQuery = v; rebuild(); } });
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
  }

  return stage.dispose;
};

export default mount;
