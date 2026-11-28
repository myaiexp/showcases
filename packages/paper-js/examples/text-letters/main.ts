// TextItem: letterRotation, letterScaling, baselineShift, capitals and underline on whole items
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each line sets one letter-level property on a PointText: rotation, scaling, baseline shift, small capitals, underline with strikethrough.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { PointText, Color } = paper;
    const base = { fontFamily: 'Inter', fontWeight: 600, fontSize: 34, justification: 'center' };
    const line = (y: number, content: string, hue: number, props: object): paper.PointText =>
      new PointText({ point: [280, y], content, fillColor: new Color({ hue, saturation: 0.55, brightness: 1 }), ...base, ...props });
    const rotated = line(90, 'letterRotation', 200, { letterRotation: 12 });
    const scaled = line(160, 'letterScaling', 40, { letterScaling: [1.4, 0.7] });
    const shifted = line(230, 'baselineShift', 330, { baselineShift: 6 });
    line(290, 'Small capitals', 140, { capitals: 'small' });
    line(350, 'underline strikethrough', 20, { underline: true, strikethrough: true, fontSize: 28 });
    scope.view.onFrame = (event: { time: number; count: number }) => {
      if (!stage.preview || event.count % 3) return;
      rotated.letterRotation = Math.sin(event.time * 1.5) * 18;
      scaled.letterScaling = new paper.Point(1.1 + Math.sin(event.time) * 0.4, 0.8);
      shifted.baselineShift = Math.sin(event.time * 2) * 10;
    };
    slider(stage, 'rotation', -40, 40, 1, 12, (v) => (rotated.letterRotation = v));
    slider(stage, 'shift', -20, 20, 1, 6, (v) => (shifted.baselineShift = v));
  });
  return stage.dispose;
};

export default mount;
