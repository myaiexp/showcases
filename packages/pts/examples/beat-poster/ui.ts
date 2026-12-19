// Overlay controls for the full view: Tap tempo, Hold and the palette chips
import type { Stage } from '../../shared/stage.ts';
import { HUES, paletteFor } from './palette.ts';

export interface Ui {
  setHold(on: boolean): void;
  /** Marks the chip for a fixed hue, or "Auto" for null. */
  setHue(h: number | null): void;
  /** Wraps the controls onto two rows on a narrow sheet. */
  setNarrow(narrow: boolean): void;
}

/** Height of the control deck, so the poster can leave room for it. */
export const DECK_WIDE = 60;
export const DECK_NARROW = 108;

export function createUi(stage: Stage, on: { tap(e: Event): void; hold(): void; hue(h: number | null): void }): Ui {
  const { signal } = stage;
  const deck = document.createElement('div');
  deck.className = 'bp-bar';
  deck.setAttribute('role', 'toolbar');
  deck.setAttribute('aria-label', 'Poster controls');

  const button = (cls: string, label: string, aria: string, fn: (e: Event) => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.setAttribute('aria-label', aria);
    b.addEventListener('click', fn, { signal });
    return b;
  };

  const tap = button('bp-tap', 'Tap tempo', 'Tap tempo: tap four times or more to set the beat (Space)', (e) => on.tap(e));
  const hold = button('bp-hold', 'Hold', 'Hold the layout and colours (H)', () => on.hold());
  hold.setAttribute('aria-pressed', 'false');

  const chips = document.createElement('div');
  chips.className = 'bp-chips';
  const auto = button('bp-chip bp-auto', 'Auto', 'Palette: step through colours each phrase', () => on.hue(null));
  const swatches = HUES.map((h) => {
    const b = button('bp-chip', '', `Palette: hue ${h}`, () => on.hue(h));
    b.style.setProperty('--strong', paletteFor(h).strong);
    b.style.setProperty('--pop', paletteFor(h).pop);
    return b;
  });
  chips.append(auto, ...swatches);

  deck.append(tap, hold, chips);
  stage.root.append(deck);
  stage.onDispose(() => deck.remove());

  return {
    setHold(onNow) {
      hold.classList.toggle('on', onNow);
      hold.setAttribute('aria-pressed', String(onNow));
    },
    setHue(h) {
      auto.classList.toggle('on', h === null);
      swatches.forEach((b, i) => b.classList.toggle('on', HUES[i] === h));
    },
    setNarrow(narrow) {
      deck.classList.toggle('narrow', narrow);
    },
  };
}
