// Fair Isle: a knitted swatch of V stitches that repeats a chart you tap
import type { Mount } from '@/types.ts';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { CSSDoodle } from '../../shared/types.ts';
import {
  CHART,
  MOTIF_NAMES,
  YARNS,
  chartRows,
  clear,
  gridSize,
  invert,
  mirror,
  MOTIFS,
  motifChart,
  toggle,
  type Chart,
  type MotifName,
} from './chart.ts';
import { chartCode, swatchCode, type Yarning } from './knit.ts';
import { layout, type Layout } from './layout.ts';
import './style.css';
import { createPanel } from './ui.ts';

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const { root, preview } = stage;
  root.classList.add('fi-root');

  const state: Yarning = { chart: motifChart('star'), cw: 0, swap: false };
  let lay: Layout = layout(stage.width, stage.height, preview);
  let grid = gridSize(lay.swatch.w, lay.swatch.h, lay.stitchW);
  let dirty = false;
  let touched = false;

  // Swatch: a backing board with the knitting on it.
  const board = document.createElement('div');
  board.className = 'fi-board';
  root.append(board);
  const swatch: CSSDoodle = stage.doodle(swatchCode(grid.cols, grid.rows, lay.swatch.w / grid.cols, state), {
    parent: board,
    attrs: { seed: 'fair-isle' },
    className: 'fi-swatch',
  });

  // Chart: a paper frame holding an 8 x 8 doodle of the same stitches.
  const paper = document.createElement('div');
  paper.className = 'fi-paper';
  const chartBox = document.createElement('div');
  chartBox.className = 'fi-chart';
  paper.append(chartBox);
  const chart: CSSDoodle = stage.doodle(chartCode(lay.chart.w / CHART, state), {
    parent: chartBox,
    attrs: { seed: 'fair-isle-chart' },
    className: 'fi-chart-doodle',
  });

  const motifOf = (c: Chart): MotifName | null => {
    const rows = chartRows(c).join();
    return MOTIF_NAMES.find((n) => MOTIFS[n].join() === rows) ?? null;
  };
  const edit = (fn: () => void): void => {
    fn();
    dirty = true;
  };
  const panel = preview
    ? null
    : createPanel(
        {
          motif: (n) => edit(() => (state.chart = motifChart(n))),
          mirror: () => edit(() => (state.chart = mirror(state.chart))),
          invert: () => edit(() => (state.chart = invert(state.chart))),
          clear: () => edit(() => (state.chart = clear())),
          yarn: (i) => edit(() => (state.cw = i)),
          swap: () => edit(() => (state.swap = !state.swap)),
        },
        stage.signal,
      );

  function place(): void {
    lay = layout(stage.width, stage.height, preview);
    root.dataset.mode = lay.mode;
    root.dataset.blurb = String(lay.blurb);
    root.dataset.compact = String(lay.compact);
    const { swatch: s } = lay;
    Object.assign(board.style, { left: `${s.x}px`, top: `${s.y}px`, width: `${s.w}px`, height: `${s.h}px` });
    chartBox.style.width = `${lay.chart.w}px`;
    chartBox.style.height = `${lay.chart.h}px`;
    if (panel) {
      const p = lay.panel!;
      Object.assign(panel.el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` });
      if (paper.parentElement !== panel.chartHost) panel.chartHost.append(paper);
      if (!panel.el.isConnected) root.append(panel.el);
    } else if (!paper.isConnected) {
      root.append(paper);
    }
    grid = gridSize(s.w, s.h, lay.stitchW);
    dirty = true;
  }
  place();
  stage.onResize(place);

  // One code regeneration per animation frame, however many taps came in.
  stage.frame(() => {
    if (!dirty) return;
    dirty = false;
    // The chart first: it is small and answers the tap at once; the swatch follows.
    stage.setCode(chart, chartCode(lay.chart.w / CHART, state));
    stage.setCode(swatch, swatchCode(grid.cols, grid.rows, lay.swatch.w / grid.cols, state));
    panel?.sync({ cw: state.cw, swap: state.swap, motif: motifOf(state.chart) });
  });

  // Tapping a chart stitch toggles it. Detail x and y are 1-based.
  chart.addEventListener(
    'click:cell',
    (e) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      edit(() => (state.chart = toggle(state.chart, x - 1, y - 1)));
    },
    { signal: stage.signal },
  );

  // The knitter: paints mirrored stitches, then turns the yarns, then a new motif. It stops
  // for good at the reader's first touch (a card is never touched).
  {
    const stop = (e: Event): void => {
      if (e.isTrusted) touched = true;
    };
    root.addEventListener('pointerdown', stop, { signal: stage.signal, capture: true });
    root.addEventListener('keydown', stop, { signal: stage.signal, capture: true });
    let seed = 7;
    const rnd = (n: number): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed % n;
    };
    stage.every(preview ? 2000 : 1500, (i) => {
      if (touched) return;
      const beat = i % 8;
      if (beat < 5) {
        const x = rnd(CHART / 2);
        const y = rnd(CHART);
        edit(() => (state.chart = toggle(toggle(state.chart, x, y), CHART - 1 - x, y)));
      } else if (beat === 5) {
        edit(() => (state.cw = (state.cw + 1) % YARNS.length));
      } else if (beat === 6) {
        edit(() => (state.swap = !state.swap));
      } else {
        const next = MOTIF_NAMES[(MOTIF_NAMES.indexOf(motifOf(state.chart) ?? 'star') + 1) % MOTIF_NAMES.length]!;
        edit(() => (state.chart = motifChart(next)));
      }
    });
  }

  return stage.dispose;
};

export default mount;
