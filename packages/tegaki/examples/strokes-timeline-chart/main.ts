// engine.strokes: one bar per stroke from its start and duration, with the engine's clock as the playhead
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Letters with several strokes get several bars. The list is recomputed with the timeline, so typing a new word redraws the chart.' });
  const writing = stage.pane({ grow: 1.2 });
  writing.style.fontSize = stage.preview ? '34px' : '72px';
  const chartBox = stage.pane({ label: 'engine.strokes', grow: 1.5 });
  chartBox.style.cssText += ';padding:0;height:100%';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  chartBox.append(canvas);

  const engine = stage.own(new TegakiEngine(writing, { text: stage.preview ? 'ink' : 'chart', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 } }));
  stage.text('text', { value: 'chart', onChange: (text) => engine.update({ text }) });

  const g = canvas.getContext('2d')!;
  stage.frame(() => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w) return;
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    g.clearRect(0, 0, w, h);
    const strokes = engine.strokes; // { entry, strokeIndex, start, duration, … } per stroke
    const total = engine.duration || 1;
    const [pad, top] = [10, 22];
    const rowH = Math.min(18, (h - top - 6) / Math.max(strokes.length, 1));
    const x = (seconds: number): number => pad + (seconds / total) * (w - pad * 2);
    g.font = '10px ui-monospace, monospace';
    strokes.forEach((s, i) => {
      g.fillStyle = `hsl(${(s.entryIndex * 47) % 360} 70% 60%)`;
      g.fillRect(x(s.start), top + i * rowH, Math.max(2, x(s.start + s.duration) - x(s.start)), rowH - 2);
      g.fillStyle = '#f4f1e8';
      g.fillText(`${s.entry.char}${s.strokeIndex + 1}`, x(s.start) + 3, top + i * rowH + rowH - 4);
    });
    g.fillStyle = '#ffffff';
    g.fillRect(x(engine.currentTime) - 1, top - 4, 2, h - top);
  });

  const listing = (): string =>
    engine.strokes.map((s) => `${s.id.padEnd(5)} ${s.entry.char} stroke ${s.strokeIndex}  start ${s.start.toFixed(2)}s  duration ${s.duration.toFixed(2)}s`).join('\n');
  stage.every(500, () => stage.info(listing()));
  if (!stage.preview) stage.say('engine.strokes → start, duration, entry.char, strokeIndex');
  return stage.dispose;
};

export default mount;
