// Small World: six degrees in a ring. Wires the rewiring model to the network, chart, readouts and controls
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { cardP, runCard } from './card.ts';
import { buildControls, type Controls } from './controls.ts';
import {
  CARD_PAIR, COLORS, ENSEMBLE_POINTS, ENSEMBLE_SEEDS, K, N, P_MAX, P_MIN, SEED, TITLE,
  fmtC, fmtL, sentence, sliderScale,
} from './data.ts';
import { ensemble, logSpace, network, ring, shortestPath, thresholds, type Network } from './graph.ts';
import { createChart } from './view-chart.ts';
import { createNetView, type Mode } from './view-net.ts';
import './style.css';
import './layout.css';

const make = <T extends keyof HTMLElementTagNameMap>(tag: T, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[T] => {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
};

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      void loadFonts();
      const card = stage.preview;
      const base = ring(N, K);
      const ring0 = network(N, K, 0, SEED);
      const curve = ensemble(N, K, logSpace(P_MIN, P_MAX, ENSEMBLE_POINTS), ENSEMBLE_SEEDS);

      // Opens with three shortcuts on the ring: enough to show the effect, few enough to count.
      const third = thresholds(base, SEED)[2] ?? 0.01;
      const openP = sliderScale.invert(Math.ceil(sliderScale(third * 1.0001)));
      let p = card ? cardP(0) : openP;
      let net: Network = network(N, K, p, SEED);
      let mode: Mode = 'ring';
      let picked: number[] = card ? [...CARD_PAIR] : [];
      let path: number[] = [];

      const view = createNetView(stage, stage.root, base);
      const panel = make('div', 'sw-panel', stage.root);
      make('h2', 'sw-title', panel).textContent = TITLE;
      const text = make('p', 'sw-text', panel);
      const stats = make('div', 'sw-stats', panel);
      const cells = [
        { label: 'Separation', color: COLORS.separation },
        { label: 'Clustering', color: COLORS.clustering },
        { label: 'Chain', color: COLORS.chain },
      ].map((c) => {
        const cell = make('div', 'sw-stat', stats);
        cell.style.setProperty('--dot', c.color);
        make('span', 'sw-stat-label', cell).textContent = c.label;
        return { value: make('b', 'sw-stat-value', cell), sub: make('span', 'sw-stat-sub', cell) };
      });
      let controls: Controls | null = null;
      const chartBox = make('div', 'sw-chartbox');
      const chart = createChart(chartBox, curve);
      if (!card) {
        controls = buildControls(panel, {
          p: (next) => apply(next, 160),
          mode(next) {
            mode = next;
            view.setMode(next, 800);
            render();
          },
        });
      }
      panel.append(chartBox);

      function chainFacts(): { value: string; sub: string } {
        const [a, b] = picked;
        if (a === undefined) return { value: '–', sub: 'tap two people' };
        if (b === undefined) return { value: '–', sub: 'tap a second person' };
        if (path.length === 0) return { value: 'none', sub: 'not connected' };
        return { value: String(path.length - 1), sub: `${path.length === 2 ? 'step' : 'steps'}${card ? '' : ' · tap to clear'}` };
      }

      function render(): void {
        const facts = { rewired: net.rewired, L: net.L, L0: ring0.L, C: net.C, C0: ring0.C };
        text.textContent = sentence(facts);
        const chain = chainFacts();
        const rows = [
          { value: fmtL(net.L), sub: `ring ${fmtL(ring0.L)}` },
          { value: fmtC(net.C), sub: `ring ${fmtC(ring0.C)}` },
          chain,
        ];
        rows.forEach((r, i) => {
          const cell = cells[i];
          if (!cell) return;
          cell.value.textContent = r.value;
          cell.sub.textContent = r.sub;
        });
        chart.mark(p, net.L / ring0.L, net.C / ring0.C);
        controls?.sync({ p, rewired: net.rewired, links: base.length, mode });
      }

      function trace(): void {
        const [a, b] = picked;
        path = a !== undefined && b !== undefined ? shortestPath(net.adj, a, b) : [];
        view.setChain(picked, path);
      }

      function apply(next: number, ms: number): void {
        p = next;
        net = network(N, K, p, SEED);
        view.setEdges(net.edges, ms);
        trace();
        render();
      }

      function layout(): void {
        const W = stage.width;
        const H = stage.height;
        const wide = W >= (card ? 440 : 720);
        const cls = stage.root.classList;
        cls.toggle('sw-card', card);
        cls.toggle('sw-wide', wide);
        cls.toggle('sw-stacked', !wide);
        cls.toggle('sw-narrow', W < 480);
        cls.toggle('sw-notitle', !wide && (card || H < 660));
        cls.toggle('sw-nostats', card && !wide);
        let area: [number, number];
        if (wide) {
          const nw = Math.round(W * 0.5);
          area = [nw, H];
          Object.assign(panel.style, { left: `${nw}px`, top: '0px', width: `${W - nw}px`, height: `${H}px` });
        } else {
          const nh = card ? Math.round(H * 0.5) : Math.min(W, Math.round(H * 0.46));
          area = [W, nh];
          Object.assign(panel.style, { left: '0px', top: `${nh}px`, width: `${W}px`, height: `${H - nh}px` });
        }
        view.setArea(area[0], area[1]);
        chart.resize(chartBox.clientWidth, chartBox.clientHeight);
      }

      const observer = new ResizeObserver(() => chart.resize(chartBox.clientWidth, chartBox.clientHeight));
      observer.observe(chartBox);
      stage.onCleanup(() => observer.disconnect());
      layout();
      stage.onResize(layout);
      view.setEdges(net.edges, 0);
      trace();
      render();

      if (card) {
        runCard(stage, apply);
        return;
      }
      view.svg.addEventListener('pointerup', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const [x, y] = d3.pointer(event, view.svg);
        const i = view.pick(x, y);
        if (picked.length === 2) picked = [];
        else if (i < 0 || picked[0] === i) return;
        else picked = [...picked, i];
        trace();
        render();
      });
    },
    { fill: true },
  );

export default mount;
