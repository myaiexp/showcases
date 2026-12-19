// Outbreak Town: herd immunity in a town of 300, wired from the model to the views
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { buildControls, type Controls } from './controls.ts';
import { COLORS, DAY_MS, DEFAULT_COVERAGE, DEFAULT_R0, LABELS, SEED, TITLE, cardLine, sentence, type TapMode } from './data.ts';
import { createRun } from './run.ts';
import { counts } from './sir.ts';
import { buildTown } from './town.ts';
import { createChart } from './view-chart.ts';
import { createTownView } from './view-town.ts';
import './style.css';
import './layout.css';

const div = (cls: string, parent?: HTMLElement): HTMLDivElement => {
  const e = document.createElement('div');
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
      const town = buildTown(SEED);
      const run = createRun(town, SEED, DEFAULT_R0);
      run.setCoverage(card ? 0.4 : DEFAULT_COVERAGE);
      let mode: TapMode = 'vaccinate';
      let shownPhase = run.phase;
      let blocked = false;

      const { canvas, context } = stage.canvas();
      canvas.className = 'ob-town';
      const view = createTownView(stage, town, context);
      const panel = div('ob-panel');
      const title = document.createElement('h2');
      title.className = 'ob-title';
      title.textContent = TITLE;
      const text = document.createElement('p');
      text.className = 'ob-text';
      panel.append(title, text);
      const legend = div('ob-legend');
      const legendNums = LABELS.map((name, k) => {
        const item = div('ob-key', legend);
        const dot = div('ob-dot', item);
        dot.style.background = COLORS[k] ?? '';
        const label = document.createElement('span');
        label.textContent = name;
        const num = document.createElement('b');
        item.append(label, num);
        return num;
      });
      let controls: Controls | null = null;
      if (!card) {
        controls = buildControls(panel, {
          r0(v) {
            run.setR0(v);
            if (run.phase === 'done') run.reset();
            render(true);
          },
          coverage(share) {
            run.setCoverage(share);
            render();
          },
          mode(m) {
            mode = m;
            render();
          },
          start() {
            run.start();
            render();
          },
          reset() {
            run.reset();
            render();
          },
        });
      }
      panel.append(legend);
      const chartBox = div('ob-chart', panel);
      stage.root.append(panel);
      const chart = createChart(chartBox);

      function render(animate = false): void {
        const c = counts(run.state);
        const facts = { phase: run.phase, counts: c, n: town.n, r0: run.r0, coverage: run.coverage, day: run.state.day };
        view.setStatus(run.state.status);
        text.textContent = card ? cardLine(facts) : sentence(facts);
        legendNums.forEach((num, k) => (num.textContent = String(c[k])));
        chart.draw(run.history, run.r0, animate);
        controls?.sync({ phase: run.phase, r0: run.r0, coverage: run.coverage, mode, blocked });
        if (run.phase === 'done' && shownPhase !== 'done' && !card) {
          d3.select(text).style('opacity', 0).transition().duration(500).style('opacity', 1);
        }
        shownPhase = run.phase;
        blocked = false;
      }

      function advance(): void {
        for (const [from, to] of run.advance()) view.pulse(from, to);
        render();
      }

      function layout(): void {
        const W = stage.width;
        const H = stage.height;
        const wide = W >= (card ? 440 : 720);
        const cls = stage.root.classList;
        cls.toggle('ob-wide', wide);
        cls.toggle('ob-stacked', !wide);
        cls.toggle('ob-card', card);
        cls.toggle('ob-short', H < 520 || (card && !wide));
        let area: { w: number; h: number };
        if (wide) {
          const pw = card ? Math.round(W * 0.5) : Math.max(320, Math.min(460, Math.round(W * 0.4)));
          area = { w: W - pw, h: H };
          Object.assign(panel.style, { left: `${W - pw}px`, top: '0px', width: `${pw}px`, height: `${H}px` });
        } else {
          const th = Math.round(H * (card ? 0.54 : H < 520 ? 0.38 : 0.36));
          area = { w: W, h: th };
          Object.assign(panel.style, { left: '0px', top: `${th}px`, width: `${W}px`, height: `${H - th}px` });
        }
        view.setArea(area.w, area.h);
        chart.resize(chartBox.clientWidth, chartBox.clientHeight);
      }

      const observer = new ResizeObserver(() => chart.resize(chartBox.clientWidth, chartBox.clientHeight));
      observer.observe(chartBox);
      stage.onCleanup(() => observer.disconnect());
      layout();
      stage.onResize(layout);
      render();

      if (card) {
        runCard(stage, { run, render, advance });
        return;
      }
      canvas.addEventListener('pointerup', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const [x, y] = d3.pointer(event, canvas);
        const i = view.pick(x, y);
        if (i < 0) return;
        if (run.phase === 'idle') {
          if (mode === 'vaccinate') run.toggle(i);
          else if (run.vaccinated[i]) blocked = true;
          else run.start(i);
        } else if (run.phase === 'running') run.seed(i);
        render();
      });
      stage.every(DAY_MS, () => {
        if (run.phase === 'running') advance();
      });
    },
    { fill: true },
  );

export default mount;
