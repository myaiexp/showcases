// Accessibility Messages: aria labels and live announcements in your own words
import Swiper from 'swiper';
import { A11y, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const LANGS = {
  en: { prev: 'Previous picture', next: 'Next picture', first: 'This is the first picture', last: 'This is the last picture' },
  fi: { prev: 'Edellinen kuva', next: 'Seuraava kuva', first: 'Tämä on ensimmäinen kuva', last: 'Tämä on viimeinen kuva' },
};
type Lang = keyof typeof LANGS;
const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Tab to an arrow and press Enter. Toggle the language to change every message." });
  const said = h('span.said', '(nothing announced yet)');
  const readout = h('div.sr', [h('b', 'Screen reader: '), said]);
  const swiperEl = h('div.swiper', [
    h('div.swiper-wrapper', range(5).map(slide)),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl, readout);

  let observer: MutationObserver | null = null;
  stage.onDispose(() => observer?.disconnect());
  const create = (lang: Lang): Swiper => {
    const m = LANGS[lang];
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [A11y, Navigation],
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        a11y: { prevSlideMessage: m.prev, nextSlideMessage: m.next, firstSlideMessage: m.first, lastSlideMessage: m.last },
      }),
    );
    // The live region is a span Swiper appends to the slider; mirror its text.
    const region = swiperEl.querySelector('.swiper-notification');
    observer?.disconnect();
    if (region) {
      observer = new MutationObserver(() => {
        said.textContent = region.textContent || '';
        stage.info(`prev arrow aria-label: "${sw.navigation.prevEl.getAttribute('aria-label')}"\nnext arrow aria-label: "${sw.navigation.nextEl.getAttribute('aria-label')}"\nlive region (aria-live=assertive): "${region.textContent}"`);
      });
      observer.observe(region, { childList: true, characterData: true, subtree: true });
    }
    stage.info(`prev arrow aria-label: "${sw.navigation.prevEl.getAttribute('aria-label')}"\nnext arrow aria-label: "${sw.navigation.nextEl.getAttribute('aria-label')}"\nlive region: (empty)`);
    return sw;
  };
  let swiper = create('en');

  if (stage.preview) {
    stage.say('a11y: { nextSlideMessage, lastSlideMessage }');
    // Enter on an arrow is what makes Swiper announce; the card presses it for you.
    let dir: 'next' | 'prev' = 'next';
    stage.every(1400, () => {
      if (swiper.isEnd) dir = 'prev';
      if (swiper.isBeginning) dir = 'next';
      const arrow = dir === 'next' ? swiper.navigation.nextEl : swiper.navigation.prevEl;
      arrow.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 13, bubbles: true }));
    });
  } else {
    stage.say('Enter or Space on a focused arrow moves the slider and puts the matching message in the live region.');
    stage.select<Lang>('language', {
      options: [
        { value: 'en', label: 'English' },
        { value: 'fi', label: 'Suomi' },
      ],
      value: 'en',
      onChange: (lang) => {
        swiper.destroy(true, true);
        swiper = create(lang);
      },
    });
    stage.button('Focus next arrow', { onClick: () => swiper.navigation.nextEl.focus() });
  }

  return stage.dispose;
};

export default mount;
