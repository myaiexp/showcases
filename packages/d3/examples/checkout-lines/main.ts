// Checkout Lines: one queue against a line per till, played from one discrete-event model
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { buildControls, type Controls } from './controls.ts';
import { CARD, DEFAULTS, SHOPS, TITLE, cardLine, fmtMin, sentence } from './data.ts';
import { computeFrame } from './frame.ts';
import { createClock } from './playback.ts';
import { meanWait } from './queue.ts';
import { buildRun, soFar, type Params, type Run } from './run.ts';
import { createShopChart, type ShopChart } from './view-charts.ts';
import { createCurveChart } from './view-curve.ts';
import { createFloorView } from './view-floor.ts';
import './style.css';
import './layout.css';

const div = (cls: string, parent?: HTMLElement, text?: string): HTMLDivElement => {
  const e = document.createElement('div');
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent?.append(e);
  return e;
};

const place = (e: HTMLElement, r: { x: number; y: number; w: number; h: number }): void => {
  Object.assign(e.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
};

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      void loadFonts();
      const card = stage.preview;
      let params: Params = { ...(card ? CARD : DEFAULTS) };
      let speed = card ? CARD.speed : DEFAULTS.speed;
      let changes = 0;
      let run: Run = buildRun(params);
      const clock = createClock(run.length, speed);

      const { canvas, context } = stage.canvas();
      canvas.className = 'cl-canvas';
      const view = createFloorView(context);
      view.setRun(run);

      const heads = SHOPS.map((shop) => {
        const box = div('cl-shop', stage.root);
        box.style.setProperty('--shop', shop.color);
        const name = div('cl-shop-name', box, shop.name);
        const num = document.createElement('b');
        num.className = 'cl-shop-num';
        const unit = document.createElement('span');
        unit.className = 'cl-shop-unit';
        unit.textContent = 'min wait';
        const readout = div('cl-shop-read', box);
        readout.append(num, unit);
        return { key: shop.key, box, name, num };
      });
      const title = card ? div('cl-card-title', stage.root, TITLE) : null;
      const caption = card ? div('cl-caption', stage.root) : null;

      const charts: Partial<Record<'snake' | 'lines', { host: HTMLDivElement; chart: ShopChart }>> = {};
      let panel: HTMLDivElement | null = null;
      let text: HTMLParagraphElement | null = null;
      let controls: Controls | null = null;
      const curveBox = div('cl-curve');
      const curve = card ? null : createCurveChart(curveBox, (ms, fn) => stage.after(ms, fn));
      if (!card) {
        for (const shop of SHOPS) {
          const host = div('cl-charts', stage.root);
          host.style.setProperty('--shop', shop.color);
          charts[shop.key] = { host, chart: createShopChart(host, shop.key, shop.color) };
        }
        panel = div('cl-panel', stage.root);
        const h = document.createElement('h2');
        h.className = 'cl-title';
        h.textContent = TITLE;
        text = document.createElement('p');
        text.className = 'cl-text';
        panel.append(h, text);
        controls = buildControls(panel, {
          tills: (tills) => rerun({ tills }),
          rho: (rho) => rerun({ rho }),
          speed(v) {
            speed = v;
            clock.speed = v;
            syncControls();
          },
          fresh: () => rerun({}),
        });
        panel.append(curveBox);
      }

      const todays = (): { snake: number; lines: number } => ({
        snake: meanWait(run.shops.snake.served),
        lines: meanWait(run.shops.lines.served),
      });
      const syncControls = (): void => controls?.sync({ tills: params.tills, rho: params.rho, speed });

      function rerun(patch: Partial<Params>): void {
        changes++;
        params = { ...params, ...patch, seed: DEFAULTS.seed + changes };
        run = buildRun(params);
        view.setRun(run);
        clock.length = run.length;
        clock.restart();
        curve?.update(params.tills, params.rho, todays());
        syncControls();
        refresh(0);
      }

      let lastText = '';
      let fadeShown = -1;
      function refresh(t: number): void {
        const snake = soFar(run.shops.snake.served, t);
        const lines = soFar(run.shops.lines.served, t);
        for (const h of heads) {
          const s = h.key === 'snake' ? snake : lines;
          h.num.textContent = s.n < 3 ? '\u2013' : fmtMin(s.mean);
        }
        const line = card ? cardLine(snake, lines, params.rho, params.tills) : sentence(snake, lines, params.rho);
        if (line !== lastText) {
          lastText = line;
          const target = card ? caption : text;
          if (target) target.textContent = line;
        }
        for (const s of SHOPS) charts[s.key]?.chart.draw(run, t);
      }

      function layout(): void {
        const f = computeFrame(stage.width, stage.height, card);
        const cls = stage.root.classList;
        cls.toggle('cl-wide', f.wide);
        cls.toggle('cl-stacked', !f.wide);
        cls.toggle('cl-card', card);
        cls.toggle('cl-short', f.short);
        view.layout(f.floors);
        for (const h of heads) place(h.box, f.heads[h.key]);
        if (title && f.title) place(title, f.title);
        title?.classList.toggle('cl-hidden', !f.title);
        if (caption && f.caption) place(caption, f.caption);
        if (panel && f.panel) place(panel, f.panel);
        for (const s of SHOPS) {
          const c = charts[s.key];
          const r = f.charts?.[s.key];
          if (c && r) {
            place(c.host, r);
            c.chart.resize(r.w, r.h);
          }
        }
        view.draw(clock.t, clock.fade);
      }

      if (curve) {
        const observer = new ResizeObserver(() => curve.resize(curveBox.clientWidth, curveBox.clientHeight));
        observer.observe(curveBox);
        stage.onCleanup(() => observer.disconnect());
      }
      layout();
      stage.onResize(layout);
      curve?.update(params.tills, params.rho, todays());
      syncControls();
      refresh(0);

      let last = 0;
      let lastChart = -1000;
      stage.own(
        d3.timer((elapsed) => {
          clock.tick(elapsed - last);
          last = elapsed;
          view.draw(clock.t, clock.fade);
          const fade = Math.round(clock.fade * 50) / 50;
          if (fade !== fadeShown) {
            fadeShown = fade;
            stage.root.style.setProperty('--cl-fade', String(fade));
          }
          if (elapsed - lastChart > 70 || clock.t === 0) {
            lastChart = elapsed;
            refresh(clock.t);
          }
        }),
      );
      if (card) runCard(stage, { caption: () => refresh(clock.t) });
    },
    { fill: true },
  );

export default mount;
