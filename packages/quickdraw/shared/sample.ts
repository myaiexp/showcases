// Sample board content: a small labelled diagram and freehand point trails
//
// Examples about something other than building records (themes, grids, export, sync) put
// this on their board so there is a drawing to look at. Records follow the shapes the
// editor itself writes (editor.js `_beginGeo`, `_beginLineish`, `_beginDraw`, `_placeText`).
import type { ColorId, ShapeRecord } from '@quickdrawjs/core';

let n = 0;
/** A readable, unique id in the editor's `shape:` namespace. */
export const sampleId = (name: string): string => `shape:${name}-${(n++).toString(36)}`;

/** Freehand trail along points in shape-local space, as the [x, y, pressure] triplets `pts` holds. */
export function trail(points: readonly (readonly [number, number])[], pressure: (t: number) => number = () => 0.5): number[] {
  const out: number[] = [];
  points.forEach(([x, y], i) => out.push(x, y, pressure(points.length > 1 ? i / (points.length - 1) : 0)));
  return out;
}

/** A wavy underline `w` long, in local space starting at 0,0. */
export function wave(w: number, amp = 8, waves = 3, steps = 48): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [t * w, Math.sin(t * Math.PI * 2 * waves) * amp];
  });
}

/** A loose spiral of `turns` turns out to radius `r`, centred on 0,0. */
export function spiral(r: number, turns = 3, steps = 120): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = t * Math.PI * 2 * turns;
    return [Math.cos(a) * r * t, Math.sin(a) * r * t];
  });
}

/** A looping cursive line, like a signature, `w` wide. */
export function loops(w: number, h = 30, count = 5, steps = 140): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = t * Math.PI * 2 * count;
    return [t * w + Math.sin(a) * h * 0.45, -Math.cos(a) * h * 0.5 + Math.sin(t * Math.PI) * -h * 0.4];
  });
}

const geo = (x: number, y: number, w: number, h: number, color: ColorId, label: string, kind = 'rectangle', fill = 'semi'): ShapeRecord => ({
  id: sampleId('geo'),
  typeName: 'shape',
  type: 'geo',
  x,
  y,
  rot: 0,
  z: 0,
  props: { geo: kind, w, h, color, size: 'm', dash: 'draw', fill, font: 'draw', label },
});

const arrow = (x: number, y: number, dx: number, dy: number, bend = 0, color: ColorId = 'grey'): ShapeRecord => ({
  id: sampleId('arrow'),
  typeName: 'shape',
  type: 'arrow',
  x,
  y,
  rot: 0,
  z: 0,
  props: { dx, dy, bend, color, size: 'm', dash: 'solid' },
});

/**
 * A planning-board sketch about 640×380 page px, origin top-left: three labelled boxes joined
 * by arrows, a sticky note, a title with a highlighter band and a pen squiggle. Fresh ids on
 * every call; z runs in array order.
 */
export function sampleBoard(): ShapeRecord[] {
  const recs: ShapeRecord[] = [
    {
      id: sampleId('highlight'),
      typeName: 'shape',
      type: 'highlight',
      x: 0,
      y: 22,
      rot: 0,
      z: 0,
      props: { pts: trail([[0, 0], [120, 2], [250, -1]]), color: 'yellow', size: 'm', done: true },
    },
    {
      id: sampleId('text'),
      typeName: 'shape',
      type: 'text',
      x: 4,
      y: 0,
      rot: 0,
      z: 0,
      props: { text: 'Launch plan', color: 'black', size: 'l', font: 'draw', autosize: true, scale: 1 },
    },
    geo(0, 110, 150, 90, 'blue', 'sketch'),
    geo(240, 100, 160, 110, 'violet', 'review', 'ellipse'),
    geo(490, 105, 150, 100, 'green', 'ship', 'hexagon', 'solid'),
    arrow(155, 155, 80, 0, -14),
    arrow(405, 155, 80, 0, 14),
    {
      id: sampleId('note'),
      typeName: 'shape',
      type: 'note',
      x: 470,
      y: 240,
      rot: 0.05,
      z: 0,
      props: { text: 'Friday demo!', color: 'yellow', size: 'm', font: 'draw', scale: 0.7 },
    },
    {
      id: sampleId('draw'),
      typeName: 'shape',
      type: 'draw',
      x: 30,
      y: 290,
      rot: 0,
      z: 0,
      props: { pts: trail(loops(300, 34), (t) => 0.35 + 0.5 * Math.sin(t * Math.PI)), color: 'red', size: 'm', dash: 'draw', done: true },
    },
    arrow(340, 300, 120, -10, -20, 'red'),
  ];
  return recs.map((r, i) => ({ ...r, z: i + 1 }));
}
