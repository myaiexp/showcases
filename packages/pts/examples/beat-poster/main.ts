// Beat poster: layout re-splits every bar and blooms on every beat of a Tempo
import { CanvasSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { BILL, SMALL_PRINT, SMALL_PRINT_SHORT, START_BPM } from './bill.ts';
import { createPainter, type Painter } from './draw.ts';
import type { Rect } from './layout.ts';
import { createPoster } from './poster.ts';
import { BPM_MAX, BPM_MIN, createTapper } from './taptempo.ts';
import { createUi, DECK_NARROW, DECK_WIDE } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#101010', retina: true, resize: true }));
  const form = space.getForm();
  let painter: Painter | null = null;

  // How the sheet sits: margin, a footer strip for the small print and BPM, and the deck below (full view).
  const geometry = () => {
    const w = space.width;
    const h = space.height;
    const narrow = w < 480;
    const deck = preview ? 0 : narrow ? DECK_NARROW : DECK_WIDE;
    const m = preview ? 8 : narrow ? 10 : 18;
    const fh = preview ? 26 : narrow ? 34 : 48;
    const footer: Rect = { x: m, y: h - deck - m - fh, w: w - 2 * m, h: fh };
    const sheet: Rect = { x: m, y: m, w: w - 2 * m, h: Math.max(40, footer.y - 10 - m) };
    // About one word per 21,000 px² of sheet; a card shows fewer so each stays big.
    const cap = preview ? 7 : 9;
    const count = Math.min(cap, Math.max(5, Math.round((sheet.w * sheet.h) / 21000)));
    const min = preview ? 40 : narrow ? 50 : 64;
    return { w, h, narrow, footer, sheet, count, min };
  };

  const poster = createPoster({ words: BILL, bpm: START_BPM, count: 9, min: 40 });
  const tapper = createTapper();
  let tapAt = -1e9;

  const relayout = (): void => {
    if (!painter) return;
    const g = geometry();
    poster.count = g.count;
    poster.min = g.min;
    ui?.setNarrow(g.narrow);
    poster.layout(g.sheet, painter.measure(BILL));
  };

  const setTempo = (e: Event): void => {
    const bpm = tapper.tap(e.timeStamp);
    tapAt = performance.now();
    if (bpm !== null) poster.tempo.bpm = Math.min(BPM_MAX, Math.max(BPM_MIN, bpm));
  };
  const toggleHold = (): void => {
    poster.hold = !poster.hold;
    ui?.setHold(poster.hold);
  };
  const pickHue = (h: number | null): void => {
    poster.pickHue(h);
    ui?.setHue(h);
  };

  const ui = preview ? null : createUi(stage, { tap: setTempo, hold: toggleHold, hue: pickHue });
  ui?.setHue(null);

  // The beat clock first, so a frame's layout and bloom are current when the poster is painted.
  space.add(poster.tempo);
  space.add({
    start: () => {
      painter = createPainter(form);
      relayout();
      // Setting the font starts Inter loading; measuring with a fallback face would size the type wrong.
      const again = (): void => {
        if (!stage.disposed) relayout();
      };
      // measure() set the font, which starts Inter loading; re-measure when that finishes (ready may come first).
      document.fonts.addEventListener('loadingdone', again, { signal: stage.signal });
      void document.fonts.ready.then(again);
    },
    resize: () => relayout(),
    animate: (time) => {
      if (!painter) return;
      poster.update(time);
      const g = geometry();
      const now = performance.now();
      painter.paint(poster, {
        width: g.w,
        height: g.h,
        sheet: g.sheet,
        footer: g.footer,
        bpm: poster.tempo.bpm,
        taps: tapper.pending(now) ? tapper.count : 0,
        tapFlash: Math.max(0, 1 - (now - tapAt) / 260),
        left: g.w < 480 ? SMALL_PRINT_SHORT : SMALL_PRINT,
      });
    },
  });

  if (!preview) {
    const { signal } = stage;
    // Any tap on the sheet counts, but not one on the deck's own buttons.
    stage.root.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        if (!(e.target as Element).closest('.bp-bar')) setTempo(e);
      },
      { signal },
    );
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as Element).closest('.bp-bar')) return;
        if (e.key === ' ') setTempo(e);
        else if (e.key.toLowerCase() === 'h') toggleHold();
        else return;
        e.preventDefault();
      },
      { signal },
    );
  }

  space.play();
  return stage.dispose;
};

export default mount;
