// Letter frequency, re-sorted: a composite bar chart with axes, gliding between two orders
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { alphabet } from './letters.ts';

const INK = '#c9d1d9';

/**
 * A composite shape: a whole bar chart. x, y and slot arrive as arrays (one entry per datum);
 * size and margins arrive through cm.constant. slot is each bar's (fractional) band position.
 */
const barY: cm.Composite = (flow, { x, y, slot, size, margin }) => {
  const { width, height } = size;
  const [top, right, bottom, left] = margin;
  const step = (width - left - right) / x.length;
  const scaleX = (i: number): number => left + slot[i] * step + step * 0.05;
  const bandwidth = step * 0.9;
  const max = Math.max(...y);
  const scaleY = cm.scaleLinear([0, max], [height - bottom, top]);
  const I: number[] = x.map((_: string, i: number) => i);

  flow.data(I).append(cm.rect, {
    x: (i) => scaleX(i),
    y: (i) => scaleY(y[i]),
    width: bandwidth,
    height: (i) => scaleY(0) - scaleY(y[i]),
    fill: (i) => `hsl(${200 + (y[i] / max) * 120}, 70%, 60%)`,
  });

  // The x axis: a baseline, then a tick and a label under each bar.
  const axisX = flow.datum(0).append(cm.group, { x: 0, y: height - bottom });
  const tickX = (i: number): number => scaleX(i) + bandwidth / 2;
  axisX.append(cm.link, { x: left, y: 0, x1: width - right, y1: 0, stroke: INK });
  axisX.data(I).append(cm.link, { x: tickX, y: 0, x1: tickX, y1: 4, stroke: INK });
  axisX.data(I).append(cm.text, {
    text: (i) => x[i],
    x: tickX,
    y: 8,
    fill: INK,
    fontSize: 10,
    fontFamily: 'sans-serif',
    textAlign: 'center',
    textBaseline: 'top',
  });

  // The y axis: a tick and a label every 2%.
  const ticks = Array.from({ length: Math.floor(max * 50) + 1 }, (_, i) => i / 50);
  const axisY = flow.datum(0).append(cm.group, { x: left, y: 0 });
  axisY.data(ticks).append(cm.link, { x: 0, y: scaleY, x1: -4, y1: scaleY, stroke: INK });
  axisY.data(ticks).append(cm.text, {
    text: (d) => `${Math.round(d * 100)}%`,
    x: -6,
    y: scaleY,
    fill: INK,
    fontSize: 10,
    fontFamily: 'sans-serif',
    textAlign: 'end',
    textBaseline: 'middle',
  });
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  // Each letter's slot in alphabetical order and in frequency order.
  const byFrequency = [...alphabet].sort((a, b) => b.frequency - a.frequency);
  const rank = new Map(byFrequency.map((d, i) => [d.letter, i]));
  const ease = (p: number): number => p * p * (3 - 2 * p);

  stage.loop((t) => {
    // Hold each order for a moment, then glide to the other over a second.
    const phase = t % 6;
    const p = ease(Math.min(1, Math.max(0, phase < 3 ? phase - 2 : phase - 5)));
    const toFrequency = phase < 3 ? p : 1 - p;
    root.append(cm.clear, { fill: '#0d0f14' });
    root.data(alphabet).append(barY, {
      x: (d) => d.letter,
      y: (d) => d.frequency,
      slot: (d, i) => i + (rank.get(d.letter)! - i) * toFrequency,
      size: cm.constant({ width, height }),
      margin: cm.constant(stage.preview ? [8, 6, 22, 34] : [20, 10, 30, 44]),
    });
    root.render();
    if (!stage.preview) stage.say(toFrequency > 0.5 ? 'sorted by frequency' : 'sorted A to Z');
  });

  return stage.dispose;
};

export default mount;
