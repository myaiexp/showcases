// Votes into Seats: a made-up 200-seat parliament, wired from model to views
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { quotientTable } from './apportion.ts';
import { runCard } from './card.ts';
import { createControls, type Controls } from './controls.ts';
import { HEADLINE, METHOD_LABELS, SCENES, START_SHARES, says, type Scene } from './data.ts';
import { districtName, PLANS, TOTAL_SEATS, type DistrictPlan } from './districts.ts';
import { elect, seatOwners } from './election.ts';
import { computeLayout, type Layout } from './layout.ts';
import { createPopover } from './popover.ts';
import type { Motion } from './util.ts';
import { createDiverge } from './viewbars.ts';
import { createChamber } from './viewchamber.ts';
import { createTiles } from './viewtiles.ts';
import { createVoteBar } from './viewvote.ts';
import './style.css';
import './style-pop.css';

const planOf = (i: number): DistrictPlan => PLANS[i]!;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      void loadFonts();
      const { root, preview } = stage;
      const svg = d3.create('svg').attr('class', 'vs-svg').attr('role', 'img').attr('aria-label', HEADLINE);
      root.append(svg.node()!);
      const group = () => svg.append('g');
      const first: Scene = preview ? SCENES[0]! : { plan: 1, method: 'dhondt', shares: START_SHARES };
      const state: Scene & { picked: number } = { ...first, picked: -1 };
      let outcome = elect(state.shares, planOf(state.plan), state.method);
      let L!: Layout;
      let raf = 0;

      const title = svg.append('text').attr('class', 'vs-card-title').text(preview ? 'Votes into Seats' : '');
      const status = svg.append('text').attr('class', 'vs-card-status').attr('text-anchor', 'end');
      const bar = createVoteBar(group(), {
        preview,
        title: 'The vote: drag a divider',
        onChange(shares) {
          state.shares = shares;
          raf ||= requestAnimationFrame(() => {
            raf = 0;
            refresh('drag');
          });
        },
      });
      const diverge = createDiverge(group(), preview);
      const chamber = createChamber(group(), TOTAL_SEATS);
      const tiles = createTiles(group(), { preview, onPick: (d) => pick(d) });
      const pop = preview ? null : createPopover(root, () => pick(-1));
      let controls: Controls | null = null;
      stage.onCleanup(() => cancelAnimationFrame(raf));

      function showPop(): void {
        const d = state.picked;
        if (!pop || d < 0) return pop?.hide();
        const plan = planOf(state.plan);
        const seats = plan.sizes[d]!;
        pop.show(
          {
            title: districtName(plan, d),
            sub: `${seats} seat${seats === 1 ? '' : 's'} · ${seats === 1 ? 'first past the post' : METHOD_LABELS[state.method]}`,
            table: quotientTable(state.method, outcome.votes[d]!, seats),
          },
          tiles.boxOf(d),
          L.width,
        );
      }

      function pick(d: number): void {
        state.picked = d === state.picked ? -1 : d;
        tiles.update(outcome, state.picked, 'snap');
        showPop();
      }

      function draw(motion: Motion): void {
        const plan = planOf(state.plan);
        bar.update(state.shares, motion);
        chamber.update(seatOwners(outcome.seats), outcome.gallagher, motion);
        diverge.update(state.shares, outcome.seats, motion);
        tiles.update(outcome, state.picked, motion);
        controls?.setSays(says(state.shares, outcome, plan, state.method));
        const districts = plan.sizes.length === 1 ? '1 national district' : `${plan.sizes.length} districts`;
        status.text(`${plan.id === 'single' ? 'First past the post' : METHOD_LABELS[state.method]} · ${districts}`);
        if (state.picked >= 0) showPop();
      }

      function refresh(motion: Motion): void {
        outcome = elect(state.shares, planOf(state.plan), state.method);
        draw(motion);
      }

      function setPlan(i: number): void {
        state.plan = i;
        state.picked = -1;
        pop?.hide();
        controls?.setPlan(i);
        tiles.configure(L.tiles, planOf(i));
      }

      function layout(): void {
        L = computeLayout(stage.width, stage.height, preview);
        svg.attr('width', L.width).attr('height', L.height).attr('viewBox', [0, 0, L.width, L.height]);
        root.style.overflowY = L.height > stage.height ? 'auto' : 'hidden';
        title.attr('x', L.head.x).attr('y', L.head.y + 16);
        status.attr('x', L.head.x + L.head.w).attr('y', L.head.y + 15).attr('display', L.mode === 'stacked' ? 'none' : null);
        bar.layout(L.bar, L.barTitle);
        chamber.layout(L.chamber, preview);
        if (L.diverge) diverge.layout(L.diverge);
        diverge.update(state.shares, outcome.seats, 'snap');
        tiles.configure(L.tiles, planOf(state.plan));
        controls?.place(L, L.mode === 'wide' ? 'wide' : 'stacked');
        draw('snap');
      }

      if (!preview) {
        root.tabIndex = 0;
        root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }));
        root.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') pick(-1);
        });
        controls = createControls(root, {
          onMethod(m) {
            state.method = m;
            controls?.setMethod(m);
            refresh('play');
          },
          onPlan(i) {
            setPlan(i);
            refresh('play');
          },
          onReset() {
            state.shares = START_SHARES.slice();
            refresh('play');
          },
        });
        controls.setMethod(state.method);
        controls.setPlan(state.plan);
      }
      layout();
      stage.onResize(layout);

      if (preview) {
        runCard(stage, (scene) => {
          state.method = scene.method;
          state.shares = scene.shares;
          if (scene.plan !== state.plan) setPlan(scene.plan);
          refresh('play');
        });
      }
    },
    { fill: true },
  );

export default mount;
