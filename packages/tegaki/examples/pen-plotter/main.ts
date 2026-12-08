// A pen plotter: a timing plugin adds pen-up travel between strokes, overlays draw the carriage
import { expandBox, TegakiEngine, unionBoxes, type StrokeFrame, type TegakiFrame, type TegakiPlugin } from 'tegaki/core';
import emsAllure from 'tegaki/fonts/ems-allure';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const DRAW_SPEED = 5; // ems of line a second with the pen down
const TRAVEL_SPEED = 14; // ems a second with the pen up

const ends = (s: StrokeFrame) => ({ from: s.path.pointAt(0), to: s.path.pointAt(1) });

// Every stroke at one steady speed, and before each one the time the pen takes to travel there.
const plotterTiming: TegakiPlugin = {
  name: 'plotter-timing',
  timing({ strokes, fontSize }) {
    let clock = 0;
    let pen = { x: 0, y: 0 };
    const times = strokes.map((s) => {
      const from = s.path.pointAt(0);
      clock += Math.hypot(from.x - pen.x, from.y - pen.y) / fontSize / TRAVEL_SPEED;
      const time = { start: clock, duration: s.path.length / fontSize / DRAW_SPEED };
      clock += time.duration;
      pen = s.path.pointAt(1);
      return time;
    });
    return { strokes: times, duration: clock + 1.5 };
  },
};

/** Where the pen is at the frame's time: on a stroke, or travelling between two of them. */
function penAt(frame: TegakiFrame): { x: number; y: number; down: boolean } {
  const drawing = frame.active[0];
  if (drawing) return { ...drawing.head, down: true };
  const next = frame.strokes.findIndex((s) => s.state === 'pending');
  if (next < 0) return { ...ends(frame.strokes.at(-1)!).to, down: false };
  const prev = frame.strokes[next - 1];
  const from = prev ? ends(prev).to : { x: 0, y: 0 };
  const to = ends(frame.strokes[next]!).from;
  const gapStart = prev ? prev.start + prev.duration : 0;
  const k = Math.min(1, Math.max(0, (frame.time - gapStart) / Math.max(1e-3, frame.strokes[next]!.start - gapStart)));
  return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, down: false };
}

const carriage: TegakiPlugin = {
  name: 'carriage',
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 0.45),
  // Pen-up moves already made, as dotted lines under the ink.
  underlay({ ctx, frame, fontSize }) {
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = 'rgba(31, 42, 68, 0.35)';
    ctx.lineWidth = Math.max(1, fontSize / 90);
    ctx.beginPath();
    frame.strokes.forEach((s, i) => {
      if (i === 0 || s.state === 'pending') return;
      const from = ends(frame.strokes[i - 1]!).to;
      const to = ends(s).from;
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
    });
    ctx.stroke();
  },
  // The gantry across the text and the pen holder on it, lifted when it travels.
  overlay({ ctx, frame, fontSize }) {
    const pen = penAt(frame);
    const reach = fontSize * 0.45;
    ctx.fillStyle = 'rgba(70, 90, 130, 0.18)';
    ctx.fillRect(pen.x - fontSize * 0.06, -reach, fontSize * 0.12, ctx.canvas.height);
    ctx.lineWidth = Math.max(1.5, fontSize / 45);
    ctx.strokeStyle = pen.down ? '#c2410c' : '#64748b';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(pen.x, pen.y - (pen.down ? 0 : fontSize * 0.06), fontSize * (pen.down ? 0.09 : 0.12), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Orange: pen down. Grey: pen up, travelling to the next stroke along the dotted line.' });
  const container = stage.pane({ paper: true });
  container.style.fontSize = stage.preview ? '50px' : '104px';
  container.style.textAlign = 'center';
  // Graph paper under the plot.
  container.parentElement!.style.backgroundImage =
    'linear-gradient(rgba(31,42,68,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(31,42,68,0.07) 1px, transparent 1px)';
  container.parentElement!.style.backgroundSize = '16px 16px';

  stage.own(
    new TegakiEngine(container, {
      text: 'plotted',
      font: emsAllure,
      time: { mode: 'uncontrolled', loop: true },
      pressure: 0, // one even pen width, like a plotter's
      timing: { strokeEasing: (t) => t }, // a steady pen, no easing within a stroke
      plugins: [plotterTiming, carriage],
    }),
  );

  stage.say('timing → pen-up travel; underlay + overlay → the plotter');
  return stage.dispose;
};

export default mount;
