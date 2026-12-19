// Margin of Error: a city of 10,000 voters, polls of it, the margin
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { createPanel, type Panel } from './controls.ts';
import {
  BATCH_PER_FRAME,
  CITY_SEED,
  emptyMessage,
  HEADLINE,
  marginText,
  MAX_POLLS,
  POLL_SEED,
  fmt,
  say,
  sharePct,
  type Reason,
} from './data.ts';
import { computeLayout, type Layout } from './layout.ts';
import { addPoll, CITY_SIZE, cityFromRanks, cityRanks, poll, shareOf, type PollResult } from './poll.ts';
import { createCharts } from './viewcharts.ts';
import { createCityView } from './viewcity.ts';
import './style.css';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      void loadFonts().then(() => {
        if (stage.alive) layout();
      });
      const { root, preview } = stage;
      const ranks = cityRanks(CITY_SIZE, CITY_SEED);
      const rand = d3.randomLcg(POLL_SEED);
      const polls: PollResult[] = [];
      let n = preview ? 100 : 400;
      let share = preview ? 0.54 : 0.52;
      let city = cityFromRanks(ranks, share);
      let truth = shareOf(city);
      let nextId = 1;
      let pending = 0;
      let dropNext = false;
      let reason: Reason = 'start';
      let L!: Layout;

      const svg = d3.create('svg').attr('class', 'moe-svg').attr('role', 'img').attr('aria-label', HEADLINE);
      root.append(svg.node()!);
      const title = svg.append('text').attr('class', 'moe-title').text(HEADLINE);
      const legend = svg.append('text').attr('class', 'moe-legend');
      const yesText = legend.append('tspan').attr('class', 'moe-yes');
      const noText = legend.append('tspan').attr('class', 'moe-no').attr('dx', 14);
      const big = svg.append('text').attr('class', 'moe-big');
      const label = svg.append('text').attr('class', 'moe-label');
      const charts = createCharts(svg);
      const cityView = createCityView(root);
      cityView.setCity(city);
      const empty = preview ? null : d3.select(root).append('div').attr('class', 'moe-empty');
      const panel: Panel | null = preview
        ? null
        : createPanel(root, { onN: setN, onShare: setShare, onPoll: request, onReset: () => reset('reset') });

      function readout(): void {
        big.text(marginText(n, truth));
        label.text(`margin of error at n = ${fmt(n)}`);
        yesText.text(`\u25cf for ${sharePct(truth)}%`);
        noText.text(`\u25cf against ${100 - sharePct(truth)}%`);
        panel?.set(n, share, say(n, truth));
        empty?.text(emptyMessage(reason, n)).style('display', polls.length ? 'none' : '');
      }

      function reset(why: Reason): void {
        reason = polls.length || why === 'reset' ? why : 'start';
        polls.length = 0;
        pending = 0;
        charts.draw(polls, truth, false);
        readout();
      }

      function setN(next: number): void {
        if (next === n) return;
        n = next;
        reset('n');
      }

      function setShare(next: number): void {
        if (next === share) return;
        share = next;
        city = cityFromRanks(ranks, share);
        truth = shareOf(city);
        cityView.setCity(city);
        charts.place(L, truth, true);
        reset('share');
      }

      function request(times: number): void {
        pending += times;
        dropNext = times === 1;
      }

      function layout(): void {
        readout();
        L = computeLayout(stage.width, stage.height, preview, (w) => panel?.measure(w) ?? 0);
        svg.attr('width', L.width).attr('height', L.height);
        root.style.overflowX = 'hidden';
        root.style.overflowY = L.height > stage.height + 0.5 ? 'auto' : 'hidden';
        for (const [text, at] of [
          [title, L.title],
          [legend, L.legend],
          [big, L.big],
          [label, L.label],
        ] as const) {
          text.attr('x', at.x).attr('y', at.y).attr('font-size', at.size);
        }
        yesText.attr('x', L.legend.x);
        cityView.place(L.city);
        charts.place(L, truth, false);
        charts.draw(polls, truth, false);
        if (panel && L.panel) panel.place(L.panel);
        if (empty) {
          const box = charts.histBox();
          empty
            .style('left', `${box.x + box.w / 2}px`)
            .style('top', `${box.y + box.h / 2}px`)
            .style('width', `${Math.min(box.w - 40, 300)}px`);
        }
      }

      layout();
      stage.onResize(layout);

      function doPoll(): void {
        const r = poll(city, n, rand);
        addPoll(polls, { id: nextId++, n: r.n, p: r.p, lo: r.lo, hi: r.hi }, MAX_POLLS);
        cityView.flash(r.sample, performance.now());
      }

      // One timer for everything: a Poll x100 is spread over frames in batches, never 100 transitions.
      stage.own(
        d3.timer(() => {
          if (pending > 0) {
            const k = Math.min(pending, BATCH_PER_FRAME);
            for (let i = 0; i < k; i++) doPoll();
            pending -= k;
            charts.draw(polls, truth, dropNext && k === 1 && pending === 0);
            empty?.style('display', 'none');
          }
          cityView.paint(performance.now());
        }),
      );

      if (preview) runCard(stage, { setN, poll: request });
    },
    { fill: true },
  );

export default mount;
