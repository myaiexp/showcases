// The town on a canvas: a force layout, districts, links, pooled pulses
import * as d3 from 'd3';
import type { Stage } from '../../shared/stage.ts';
import { COLORS, HOOD_NAMES } from './data.ts';
import { I, V } from './sir.ts';
import type { Town } from './town.ts';

interface Person extends d3.SimulationNodeDatum {
  i: number;
}
type Tie = d3.SimulationLinkDatum<Person> & { k: number };

export interface TownView {
  /** Sets the rectangle (from the canvas origin) the town lives in; the layout re-settles. */
  setArea(w: number, h: number): void;
  setStatus(status: Uint8Array): void;
  /** A pulse along the link that carried an infection. */
  pulse(from: number, to: number): void;
  /** The person under (x, y) within the touch radius, or -1. */
  pick(x: number, y: number): number;
}

const POOL = 120;
const PULSE_MS = 460;

export function createTownView(stage: Stage, town: Town, ctx: CanvasRenderingContext2D): TownView {
  const n = town.n;
  const nodes: Person[] = Array.from({ length: n }, (_, i) => ({ i }));
  const ties: Tie[] = town.links.map(([source, target], j) => ({ source, target, k: town.kind[j] ?? 0 }));
  const rand = d3.randomLcg(5);
  const hoodOf = (i: number): number => town.hood[i] ?? 0;
  let status: Uint8Array = new Uint8Array(n);
  let w = 0;
  let h = 0;
  let radius = 3;
  let spacing = 16;
  let centres: [number, number][] = [];
  let dirty = true;
  const pulses = { from: new Int16Array(POOL), to: new Int16Array(POOL), at: new Float64Array(POOL).fill(-1e9), next: 0 };

  const sim = stage.own(d3.forceSimulation(nodes).stop());
  const link = d3.forceLink<Person, Tie>(ties).strength((t) => [0.9, 0.05, 0.012][t.k] ?? 0.01);
  const x = d3.forceX<Person>((d) => centres[hoodOf(d.i)]?.[0] ?? 0).strength(0.16);
  const y = d3.forceY<Person>((d) => centres[hoodOf(d.i)]?.[1] ?? 0).strength(0.16);
  const charge = d3.forceManyBody<Person>();
  const collide = d3.forceCollide<Person>();
  sim.force('link', link).force('charge', charge).force('collide', collide).force('x', x).force('y', y);
  const keepInside = (): void => {
    const pad = radius + 2;
    for (const d of nodes) {
      d.x = Math.max(pad, Math.min(w - pad, d.x ?? 0));
      d.y = Math.max(pad, Math.min(h - pad, d.y ?? 0));
    }
    dirty = true;
  };
  sim.on('tick', keepInside);

  function setArea(width: number, height: number): void {
    const first = w === 0;
    w = width;
    h = height;
    spacing = Math.sqrt((w * h) / n);
    radius = Math.max(2.3, Math.min(4.6, spacing * 0.2));
    const cx = w / 2;
    const cy = h / 2;
    const k = town.hoods;
    centres = d3.range(k).map((j) => {
      const a = -Math.PI / 2 + (2 * Math.PI * j) / k + 0.3;
      return [cx + Math.cos(a) * w * 0.3, cy + Math.sin(a) * h * 0.29] as [number, number];
    });
    // forceX/forceY evaluate their accessors once when set, so set them again for the new centres.
    x.x((d) => centres[hoodOf(d.i)]?.[0] ?? cx);
    y.y((d) => centres[hoodOf(d.i)]?.[1] ?? cy);
    link.distance((t) => [radius * 2.6, spacing * 1.3, spacing * 2.4][t.k] ?? spacing);
    charge.strength(-0.05 * spacing * spacing).distanceMax(spacing * 6);
    collide.radius(radius + 1.4);
    if (first) {
      for (const d of nodes) {
        const c = centres[hoodOf(d.i)]!;
        d.x = c[0] + (rand() - 0.5) * spacing * 5;
        d.y = c[1] + (rand() - 0.5) * spacing * 5;
      }
      sim.alpha(1);
      for (let t = 0; t < 140; t++) sim.tick();
      keepInside();
    }
    sim.alpha(first ? sim.alpha() : 0.5).restart();
    dirty = true;
  }

  function draw(now: number): void {
    ctx.clearRect(0, 0, stage.width, stage.height);
    if (w * h > 90000) {
      centres.forEach((c, j) => {
        const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], spacing * 5.2);
        g.addColorStop(0, 'rgba(150,170,205,0.11)');
        g.addColorStop(1, 'rgba(150,170,205,0)');
        ctx.fillStyle = g;
        ctx.fillRect(c[0] - spacing * 5.2, c[1] - spacing * 5.2, spacing * 10.4, spacing * 10.4);
      });
    }
    const kinds = [
      { k: 0, style: 'rgba(170,185,215,0.34)' },
      { k: 1, style: 'rgba(150,170,205,0.13)' },
      { k: 2, style: 'rgba(150,170,205,0.09)' },
    ];
    ctx.lineWidth = 1;
    for (const { k, style } of kinds) {
      ctx.beginPath();
      for (const t of ties) {
        if (t.k !== k) continue;
        const a = t.source as Person;
        const b = t.target as Person;
        ctx.moveTo(a.x ?? 0, a.y ?? 0);
        ctx.lineTo(b.x ?? 0, b.y ?? 0);
      }
      ctx.strokeStyle = style;
      ctx.stroke();
    }
    drawPulses(now);
    for (const d of nodes) {
      const s = status[d.i] ?? 0;
      if (s === I) {
        ctx.fillStyle = 'rgba(255,93,74,0.22)';
        ctx.beginPath();
        ctx.arc(d.x ?? 0, d.y ?? 0, radius * 2.3, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.fillStyle = COLORS[s] ?? '#888';
      ctx.beginPath();
      ctx.arc(d.x ?? 0, d.y ?? 0, s === I ? radius * 1.2 : radius, 0, 2 * Math.PI);
      ctx.fill();
      if (s === V) {
        ctx.strokeStyle = 'rgba(255,236,190,0.75)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    drawNames();
  }

  /** Neighbourhood names over the dots, with a dark halo so they read on top of them. */
  function drawNames(): void {
    if (w * h <= 90000) return;
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    centres.forEach((c, j) => {
      const name = (HOOD_NAMES[j] ?? '').toUpperCase();
      const ny = Math.max(8, c[1] - spacing * 4.1);
      ctx.strokeStyle = 'rgba(10,14,24,0.8)';
      ctx.strokeText(name, c[0], ny);
      ctx.fillStyle = 'rgba(214,222,238,0.8)';
      ctx.fillText(name, c[0], ny);
    });
    ctx.lineWidth = 1;
  }

  function drawPulses(now: number): void {
    for (let p = 0; p < POOL; p++) {
      const u = (now - (pulses.at[p] ?? -1e9)) / PULSE_MS;
      if (u < 0 || u >= 1) continue;
      const a = nodes[pulses.from[p] ?? 0]!;
      const b = nodes[pulses.to[p] ?? 0]!;
      const e = d3.easeCubicOut(u);
      ctx.strokeStyle = `rgba(255,120,96,${(0.9 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x ?? 0, a.y ?? 0);
      ctx.lineTo(b.x ?? 0, b.y ?? 0);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,214,200,${(1 - u * 0.6).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc((a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * e, (a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * e, radius * 0.9, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.lineWidth = 1;
  }

  const hasPulses = (now: number): boolean => pulses.at.some((t) => now - t < PULSE_MS);
  stage.own(
    d3.timer(() => {
      const now = performance.now();
      if (dirty || hasPulses(now)) {
        draw(now);
        dirty = false;
      }
    }),
  );
  stage.onResize(() => {
    dirty = true;
  });

  return {
    setArea,
    setStatus(next) {
      status = next;
      dirty = true;
    },
    pulse(from, to) {
      const p = pulses.next++ % POOL;
      pulses.from[p] = from;
      pulses.to[p] = to;
      pulses.at[p] = performance.now();
    },
    pick(px, py) {
      return sim.find(px, py, Math.max(14, radius * 4))?.i ?? -1;
    },
  };
}
