// Broadsheet: a front page whose columns reflow around two figures you drag
import type { Mount } from '@/types.ts';
import { loadFonts, SANS, SERIF } from '../../shared/fonts.ts';
import { attachDrag, createDisc, createQuote, type Disc, type Quote } from './figures.ts';
import type { Obstacle } from './flow.ts';
import { Page, type Frame } from './page.ts';
import { CAPTION, PULL_QUOTE } from './story.ts';
import './style.css';

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};

  const root = document.createElement('div');
  root.className = 'bs-root';
  el.append(root);
  const page = new Page(root);

  let frame: Frame | null = null;
  let disc: Disc | null = null;
  let quote: Quote | null = null;
  let figKey = '';
  let size = { w: 0, h: 0 };
  const u = { disc: [0.5, 0.1], quote: [0.82, 0.62] };
  const removers: Array<() => void> = [];

  const obstacles = (): Obstacle[] => [...(disc?.obstacles() ?? []), ...(quote?.obstacles() ?? [])];
  const reflow = (): void => {
    if (frame) page.flow(frame, obstacles());
  };

  /** Rebuilds the figures when their sizes change (card/full, width), keeping their places. */
  const buildFigures = (f: Frame): void => {
    // On a phone the single column is narrow: small figures leave the story room to run beside them.
    const narrow = f.W < 480;
    const r = f.card ? 38 : narrow ? 34 : Math.round(Math.min(84, Math.max(52, f.W * 0.085)));
    const colW = f.cols[0]!.w;
    const inner = narrow ? Math.round(colW * 0.5) : Math.round(Math.min(250, Math.max(140, colW - 30)));
    const quotePx = narrow ? 14 : 19;
    const key = `${f.card}|${r}|${inner}|${quotePx}`;
    if (key === figKey) return;
    figKey = key;
    removers.splice(0).forEach((fn) => fn());
    if (disc) u.disc = [disc.u, disc.v];
    if (quote) u.quote = [quote.u, quote.v];
    page.figLayer.replaceChildren();
    const capFont = `italic 400 ${f.card ? 10 : 11}px ${SERIF}`;
    disc = createDisc(page.figLayer, r, f.card ? CAPTION.card : CAPTION.full, capFont, u.disc[0]!, u.disc[1]!);
    quote = f.card
      ? null
      : createQuote(page.figLayer, PULL_QUOTE.text, PULL_QUOTE.who, `italic 400 ${quotePx}px ${SERIF}`, `600 10px ${SANS}`, Math.round(quotePx * 1.3), inner, u.quote[0]!, u.quote[1]!);
    if (!preview) {
      const bounds = (): Frame['bounds'] => frame!.bounds;
      for (const fig of [disc, quote]) if (fig) removers.push(attachDrag(fig, root, bounds, reflow));
    }
  };

  const layout = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w === 0 || h === 0) return;
    size = { w, h };
    frame = page.frame(w, h, preview);
    buildFigures(frame);
    for (const fig of [disc, quote]) fig?.place(frame.bounds);
    reflow();
  };

  layout();
  const ro = new ResizeObserver(() => {
    if (el.clientWidth !== size.w || el.clientHeight !== size.h) layout();
  });
  ro.observe(el);

  // The preview has no pointer: the disc drifts on a slow Lissajous path across the columns.
  let raf = 0;
  if (preview) {
    let last = 0;
    const tick = (t: number): void => {
      raf = requestAnimationFrame(tick);
      if (t - last < 33 || !frame || !disc) return;
      last = t;
      disc.u = 0.5 + 0.5 * Math.sin(t * 0.00031);
      disc.v = 0.5 + 0.5 * Math.sin(t * 0.00023 + 1.3);
      disc.place(frame.bounds);
      reflow();
    };
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    removers.splice(0).forEach((fn) => fn());
    root.remove();
  };
};

export default mount;
