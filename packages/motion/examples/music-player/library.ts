// Library: a grid of generated covers; the ring on the playing album slides between them as a shared layout element
import { motionValue, stagger, styleEffect, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { paintArt } from './covers.ts';
import { ALBUMS, TRACKS } from './data.ts';
import { tap } from './tap.ts';

const SLIDE = { type: 'spring', visualDuration: 0.45, bounce: 0.2 } as const;

export interface Library {
  /** Moves the ring to the album that is playing. */
  setCurrent(albumId: string): void;
  /** The cards rise in one after another. */
  intro(): void;
  destroy(): void;
}

interface Deps {
  parent: HTMLElement;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  preview: boolean;
  onPlay(albumId: string): void;
}

export function createLibrary({ parent, live, scope, preview, onPlay }: Deps): Library {
  const lib = document.createElement('section');
  lib.className = 'mp-lib';
  lib.innerHTML = `<header class="mp-lib-h"><h2>Library</h2><span>${ALBUMS.length} albums, ${TRACKS.length} tracks</span></header>
    <div class="mp-scroll"><div class="mp-grid"></div></div>`;
  parent.append(lib);
  const scroller = lib.querySelector<HTMLElement>('.mp-scroll')!;
  const grid = lib.querySelector<HTMLElement>('.mp-grid')!;

  const cards = new Map<string, HTMLElement>();
  for (const a of ALBUMS) {
    const card = document.createElement(preview ? 'div' : 'button');
    if (!preview) (card as HTMLButtonElement).type = 'button';
    card.className = 'mp-album';
    card.innerHTML = '<div class="mp-album-art"><div class="mp-art"></div></div><b></b><span></span>';
    paintArt(card.querySelector<HTMLElement>('.mp-art')!, a);
    card.querySelector('b')!.textContent = a.title;
    card.querySelector('span')!.textContent = `${a.artist}, ${a.year}`;
    if (!preview) card.setAttribute('aria-label', `Play ${a.title} by ${a.artist}`);
    grid.append(card);
    cards.set(a.id, card);
    if (!preview) tap({ scope, live }, card, `tap:album-${a.id}`, () => onPlay(a.id), { depth: 0.95 });
  }

  const mark = document.createElement('div');
  mark.className = 'mp-mark';
  mark.setAttribute('data-layout-id', 'lib-mark');
  const stopMark = styleEffect(mark, { borderRadius: motionValue(12) });
  live.onDispose(stopMark);
  let placed = false;

  const reveal = (card: HTMLElement): void => {
    const [top, bottom] = [card.offsetTop, card.offsetTop + card.offsetHeight];
    if (top < scroller.scrollTop || bottom > scroller.scrollTop + scroller.clientHeight) {
      scroller.scrollTo({ top: Math.max(0, top - 12), behavior: 'smooth' });
    }
  };

  return {
    setCurrent(albumId) {
      const card = cards.get(albumId)!;
      const slot = card.querySelector<HTMLElement>('.mp-album-art')!;
      if (placed) live.slot('lib:mark').layout(lib, () => slot.append(mark), SLIDE);
      else slot.append(mark);
      placed = true;
      for (const [id, c] of cards) c.toggleAttribute('aria-current', id === albumId);
      if (!preview) reveal(card);
    },
    intro() {
      live.slot('lib:intro').animate([...cards.values()], { opacity: [0, 1], y: [16, 0] }, { duration: 0.5, delay: stagger(0.04) });
    },
    destroy() {
      lib.remove();
    },
  };
}
