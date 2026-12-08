// engine.frameAt(): every stroke is pending, drawing or done at a given time; drawn here as coloured paths
import { type StrokePath, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = { pending: '#6b7488', drawing: '#ffb020', done: '#35d0a5' } as const;

function trace(g: CanvasRenderingContext2D, path: StrokePath): void {
  g.beginPath();
  path.points.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  if (path.points.length === 1) g.arc(path.points[0]!.x, path.points[0]!.y, 1.5, 0, Math.PI * 2);
  g.stroke();
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Both panes show the same time. Grey strokes are pending, amber ones are being drawn, green ones are done.' });
  const ink = stage.pane({ label: 'the engine' });
  const states = stage.pane({ label: 'engine.frameAt()' });
  ink.style.fontSize = states.style.fontSize = stage.preview ? '34px' : '72px';

  const engine = stage.own(new TegakiEngine(ink, { text: 'states', font: caveat, time: 0 }));
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  states.append(canvas);
  const g = canvas.getContext('2d')!;

  function draw(): void {
    // The canvas is as big as the engine's own box, so frame coordinates (px from its top-left) line up.
    const [w, h] = [engine.element.offsetWidth, engine.element.offsetHeight];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    g.clearRect(0, 0, w, h);
    g.lineCap = g.lineJoin = 'round';
    const count = { pending: 0, drawing: 0, done: 0 };
    for (const s of engine.frameAt().strokes) {
      count[s.state]++;
      g.strokeStyle = COLORS[s.state];
      g.lineWidth = s.state === 'pending' ? 1.2 : 3;
      if (s.state === 'drawing') trace(g, s.path.slice(0, s.progress)); // the drawn part, as thick as the pen
      else trace(g, s.path);
    }
    stage.say(`pending ${count.pending} · drawing ${count.drawing} · done ${count.done}`);
  }

  const seek = (share: number): void => (engine.update({ time: share * engine.duration }), draw());
  stage.slider('time', { min: 0, max: 1, step: 0.005, value: 0.4, format: (v) => `${Math.round(v * 100)}%`, onInput: seek });
  seek(0.4);
  // The first layout may not be ready yet: draw again when the timeline arrives and in the card's sweep.
  stage.frame((t) => (stage.preview ? seek(0.5 - 0.5 * Math.cos(t / 1500)) : draw()));

  return stage.dispose;
};

export default mount;
