// Pen plotter: a seeded poster of overlapping shapes, hatched face by face and plotted live as SVG
import { SVGForm, SVGSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { layoutFor, type Layout } from './compose.ts';
import { createPoster, cycleFace, faceAt, type Poster } from './plan.ts';
import { backCount, DESK, paintBack, paintLive, plateNo } from './sheet.ts';
import { createUi, SPEEDS } from './ui.ts';
import './style.css';

/** A whole poster plots in about this long at speed 1. */
const PLOT_SECONDS = 26;
const CARD_PLOT_SECONDS = 15;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const space = stage.own(new SVGSpace(stage.pane({ svg: true })).setup({ bgcolor: DESK, resize: true }));
  // Two layers: finished chunks (repainted when a chunk completes) under the live frame (every frame).
  const back = space.getForm();
  const live = new SVGForm(space);
  // An SVGSpace keeps the last non-empty frame when a frame draws nothing, so a finished print costs nothing.
  space.refresh(false);

  let seed = preview ? 7 : 11;
  let lay: Layout | null = null;
  let poster: Poster | null = null;
  let cost = 0;
  let speed = 1;
  let hold = 0;
  let dirty = true;
  let backN = -1;
  let touched = false;

  const newPoster = (keepDone = false): void => {
    if (!lay) return;
    const was = poster && cost >= poster.plan.total;
    poster = createPoster(seed, lay.art, preview);
    cost = keepDone && was ? poster.plan.total : 0;
    hold = 0;
    dirty = true;
    backN = -1;
  };
  const fresh = (): void => {
    seed = (seed * 7 + 31) % 9973;
    newPoster();
  };

  // One release for every export URL, registered once.
  const urls = new Set<string>();
  stage.onDispose(() => urls.forEach((u) => URL.revokeObjectURL(u)));

  const save = (): void => {
    if (!poster) return;
    // Finish the plot first so the file is the whole print, not a half-drawn frame with a pen on it.
    cost = poster.plan.total;
    dirty = true;
    stage.after(90, () => {
      const blob = new Blob([space.toSVG(true)], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pen-plotter-${plateNo(seed)}.svg`;
      a.click();
      urls.add(url);
      stage.after(1500, () => {
        URL.revokeObjectURL(url);
        urls.delete(url);
      });
    });
  };

  space.add({
    start: () => {
      lay = layoutFor(space.width, space.height, preview);
      newPoster();
    },
    resize: () => {
      const next = layoutFor(space.width, space.height, preview);
      if (lay && next.w === lay.w && next.h === lay.h) return;
      lay = next;
      newPoster(true);
    },
    animate: (_time, ftime) => {
      if (!lay || !poster) return;
      const dt = Math.min(0.05, ftime / 1000);
      const total = poster.plan.total;
      if (cost < total) {
        cost = Math.min(total, cost + (dt * total * speed) / (preview ? CARD_PLOT_SECONDS : PLOT_SECONDS));
        dirty = true;
      } else {
        // Held on the finished print; a card, and a full view nobody has touched, go on to the next poster.
        hold += dt;
        if ((preview || !touched) && hold > (preview ? 5 : 8)) fresh();
      }
      if (dirty) {
        dirty = false;
        const n = backCount(poster, cost);
        if (n !== backN) {
          paintBack(back, lay, poster, n);
          backN = n;
        }
        paintLive(live, lay, poster, cost, n);
      }
    },
  });

  if (!preview) {
    const { signal } = stage;
    const ui = createUi(stage, {
      fresh: () => ((touched = true), fresh()),
      save: () => ((touched = true), save()),
      speed: (v) => {
        touched = true;
        speed = v;
      },
    });
    space.element.addEventListener(
      'pointerdown',
      (e) => {
        const pe = e as PointerEvent;
        if (pe.button !== 0 || !pe.isPrimary) return;
        touched = true;
        if (!poster) return;
        const r = space.element.getBoundingClientRect();
        const i = faceAt(poster, (e as PointerEvent).clientX - r.left, (e as PointerEvent).clientY - r.top);
        if (i < 0) return;
        cost = Math.min(cost, cycleFace(poster, i));
        hold = 0;
        dirty = true;
      },
      { signal },
    );
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toLowerCase();
        if (k === 'n') fresh();
        else if (k === 'e') save();
        else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          speed = Math.max(SPEEDS.min, Math.min(SPEEDS.max, speed + (e.key === 'ArrowUp' ? 0.5 : -0.5)));
          ui.setSpeed(speed);
        } else return;
        touched = true;
        e.preventDefault();
      },
      { signal },
    );
  }

  space.play();
  return stage.dispose;
};

export default mount;
