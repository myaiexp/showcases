// Endpapers: a bookbinder's marbling bench, a combed @marble sheet laid as the endpapers of an open cloth-bound book
import '@css-doodle/addons/gradient-2d';
import '@css-doodle/addons/marble';
import '@css-doodle/addons/pigment';
import '@css-doodle/addons/spring';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { Mount } from '@/types.ts';
import {
  FALL,
  cardStep,
  clothCode,
  dishCode,
  initialState,
  layout,
  pickInk,
  raster,
  sheetCode,
  springCode,
  type BenchState,
} from './endpapers.ts';
import { createPanel, type Panel } from './ui.ts';
import './style.css';

const LIFT_MS = 380;

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const state: BenchState = { ...initialState(), ...(stage.preview ? cardStep(0) : {}) };
  const px = raster(stage.preview);
  let lay = layout(stage.width, stage.height, stage.preview);

  // The book: cloth cover (a mesh gradient), a weave over it, then the leaf with the marbled sheet.
  const book = document.createElement('div');
  book.className = 'ep-book';
  const cloth = stage.doodle('@grid: 1 / 100%;', { parent: book, className: 'ep-cloth' });
  const weave = document.createElement('div');
  weave.className = 'ep-weave';
  book.append(weave);
  const leaf = document.createElement('div');
  leaf.className = 'ep-leaf';
  const sheetBox = document.createElement('div');
  sheetBox.className = 'ep-sheet';
  sheetBox.style.cssText = `width:${px.w}px;height:${px.h}px`;
  const sheet = stage.doodle('@grid: 1 / 100%;', { parent: sheetBox, className: 'ep-marble' });
  const gutter = document.createElement('div');
  gutter.className = 'ep-gutter';
  leaf.append(sheetBox, gutter);
  stage.root.append(book, leaf);
  // The springs live in a doodle: its cell holds two linear() easings, read back as CSS variables.
  const springs = stage.doodle(springCode(), { className: 'ep-springs' });
  const readSprings = stage.frame(() => {
    const cell = springs.shadowRoot?.querySelector('cell');
    const cs = cell ? getComputedStyle(cell) : null;
    const soft = cs?.getPropertyValue('--soft').trim();
    const lively = cs?.getPropertyValue('--lively').trim();
    if (!soft || !lively) return;
    stage.root.style.setProperty('--ease-soft', soft);
    stage.root.style.setProperty('--ease-lively', lively);
    stage.root.classList.add('ep-sprung');
    readSprings();
  });

  let panel: Panel | undefined;
  let dish: ReturnType<typeof stage.doodle> | undefined;
  const shown = { cloth: '', sheet: '', dish: '' };
  let lastSheet = '';
  const dirty = { cloth: true, sheet: true, dish: true };
  let settle = (): void => {};
  let pulling = false;

  const place = (): void => {
    lay = layout(stage.width, stage.height, stage.preview);
    const b = lay.book;
    book.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;font-size:${b.w / 100}px`;
    const s = lay.sheet;
    leaf.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px`;
    // The raster covers the leaf: on a phone the leaf is taller than the sheet, so its middle shows.
    const k = Math.max(s.w / px.w, s.h / px.h);
    sheetBox.style.transform = `translate(${(s.w - px.w * k) / 2}px, ${(s.h - px.h * k) / 2}px) scale(${k})`;
    stage.root.classList.toggle('ep-side', lay.side);
    stage.root.classList.toggle('ep-narrow', !lay.side && stage.width < 480);
    if (panel && lay.panel) {
      const p = lay.panel;
      panel.el.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;
    }
  };

  // Every input marks what it changes; the frame loop recompiles each doodle at most once a frame,
  // and only when its code differs from what is showing.
  const touch = (...what: ('cloth' | 'sheet' | 'dish')[]): void => {
    for (const k of what) dirty[k] = true;
    panel?.mark(state);
  };
  const fall = (): void => {
    settle();
    shown.sheet = sheetCode(state, true);
    stage.setCode(sheet, shown.sheet);
    // Once every drop has landed the picture stops changing: compile the same sheet without time.
    settle = stage.after(FALL * 1000 + 300, () => {
      shown.sheet = sheetCode(state, false);
      stage.setCode(sheet, shown.sheet);
    });
  };
  const render = (): void => {
    if (dirty.cloth) {
      const code = clothCode(state);
      if (code !== shown.cloth) stage.setCode(cloth, (shown.cloth = code));
    }
    if (dirty.dish && dish) {
      const code = dishCode(state);
      if (code !== shown.dish) stage.setCode(dish, (shown.dish = code));
    }
    if (dirty.sheet && !pulling) {
      const key = `${state.seed}|${sheetCode(state, true)}`;
      if (key !== lastSheet) {
        lastSheet = key;
        fall();
      }
      dirty.sheet = false;
    }
    dirty.cloth = dirty.dish = false;
  };

  // Pull a sheet: the old one lifts off the bath, a new one dips in from below and the drops fall.
  const pull = (): void => {
    if (pulling) return;
    pulling = true;
    state.seed = `sheet-${Math.random().toString(36).slice(2, 8)}`;
    leaf.classList.add('ep-lift');
    stage.after(LIFT_MS, () => {
      leaf.classList.add('ep-dip');
      leaf.classList.remove('ep-lift');
      void leaf.offsetWidth;
      pulling = false;
      dirty.sheet = true;
      render();
      leaf.classList.remove('ep-dip');
    });
  };

  place();
  stage.onResize(() => place());
  stage.frame(() => {
    if (dirty.cloth || dirty.sheet || dirty.dish) render();
  });

  if (stage.preview) {
    stage.root.classList.add('ep-card');
    let n = 0;
    stage.every(5200, () => {
      Object.assign(state, cardStep(++n));
      touch('cloth', 'dish');
      pull();
    });
  } else {
    panel = createPanel(
      stage.root,
      {
        pull,
        ink: (i) => ((state.inks = pickInk(state.inks, i)), touch('sheet', 'dish')),
        blend: () => ((state.blend = !state.blend), touch('sheet')),
        mix: (i) => {
          state.mix = i;
          state.blend = true;
          touch('sheet');
        },
        drops: (i) => ((state.drops = i), touch('sheet')),
        comb: (i) => ((state.comb = i), touch('sheet')),
        cloth: (i) => ((state.cloth = i), touch('cloth')),
      },
      stage.signal,
    );
    dish = stage.doodle('@grid: 1 / 100%;', { parent: panel.dish, className: 'ep-dishdoodle' });
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.target !== stage.root || (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'p')) return;
        e.preventDefault();
        pull();
      },
      { signal: stage.signal },
    );
    stage.root.classList.add('ep-ready');
    panel.mark(state);
    place();
  }
  render();

  return stage.dispose;
};

export default mount;
