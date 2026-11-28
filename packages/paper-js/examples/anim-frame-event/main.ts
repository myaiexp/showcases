// The frame event: count, time and delta drawn as three moving markers
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Pink moves a step per frame (count), blue moves with elapsed seconds (time), amber scales by the time since the last frame (delta).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const text = readout(stage);
  const lane = (y: number): void => {
    new Path.Line({ from: [40, y], to: [520, y], strokeColor: '#2a3342', strokeWidth: 3, strokeCap: 'round' });
  };
  [90, 200, 310].forEach(lane);
  const byCount = new Path.Circle({ center: [40, 90], radius: 16, fillColor: '#ff6fb5' });
  const byTime = new Path.Circle({ center: [40, 200], radius: 16, fillColor: '#5ad1ff' });
  const byDelta = new Path.Circle({ center: [40, 310], radius: 16, fillColor: '#ffc857' });
  let x = 40;

  scope.view.onFrame = (event: { count: number; time: number; delta: number }) => {
    // Frame-based: speed depends on the refresh rate.
    byCount.position = new paper.Point(40 + (event.count * 3) % 480, 90);
    // Time-based: one lap every 4 seconds on any display.
    byTime.position = new paper.Point(40 + ((event.time * 120) % 480), 200);
    // Delta-based: integrate velocity over the frame time, 120 units per second.
    x = 40 + ((x - 40 + 120 * event.delta) % 480);
    byDelta.position = new paper.Point(x, 310);
    if (text) text.textContent = `count ${event.count}   time ${event.time.toFixed(2)} s   delta ${(event.delta * 1000).toFixed(1)} ms`;
  };
  return stage.dispose;
};

export default mount;
