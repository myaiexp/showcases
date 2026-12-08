// Element Update Parameters: change attributes or properties after init and the slider follows
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type Route = 'attributes' | 'properties';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the sliders: the element passes each change on to the running Swiper.' });
  register();

  let route: Route = 'attributes';
  let container = h('swiper-container');

  const show = (): void => {
    const p = container.swiper.params;
    stage.info(`updated by: ${route}\nswiper.params.slidesPerView: ${p.slidesPerView}  ·  spaceBetween: ${p.spaceBetween}  ·  speed: ${p.speed}\nswiper.slides.length: ${container.swiper.slides.length}`);
  };
  const build = (): void => {
    const slides = range(9).map((i) =>
      h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
    );
    container = h('swiper-container', { init: 'false', pagination: true, 'grab-cursor': true }, slides);
    // Initialised from properties, so properties can update it; attributes keep working as well.
    Object.assign(container, { slidesPerView: 2, spaceBetween: 12, speed: 400 });
    stage.root.replaceChildren(container);
    container.initialize();
    show();
  };
  build();

  const set = (attr: string, prop: 'slidesPerView' | 'spaceBetween' | 'speed', value: number): void => {
    if (route === 'attributes') container.setAttribute(attr, String(value));
    else container[prop] = value;
    show();
  };

  if (stage.preview) {
    stage.say('el.setAttribute("slides-per-view", n)');
    let n = 1;
    stage.every(1500, () => {
      n = (n % 3) + 1;
      set('slides-per-view', 'slidesPerView', n);
    });
  } else {
    stage.say('Updating: setAttribute("slides-per-view", 3) or el.slidesPerView = 3 both reach the instance.');
    stage.select<Route>('route', {
      options: [{ value: 'attributes', label: 'setAttribute' }, { value: 'properties', label: 'element property' }],
      value: route,
      onChange: (v) => { route = v; show(); },
    });
    stage.slider('slides-per-view', { min: 1, max: 5, step: 1, value: 2, onInput: (v) => set('slides-per-view', 'slidesPerView', v) });
    stage.slider('space-between', { min: 0, max: 40, step: 2, value: 12, onInput: (v) => set('space-between', 'spaceBetween', v) });
    stage.slider('speed', { min: 100, max: 1500, step: 100, value: 400, onInput: (v) => set('speed', 'speed', v) });
  }

  return stage.dispose;
};

export default mount;
