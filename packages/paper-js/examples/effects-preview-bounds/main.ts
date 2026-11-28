// Effects: previewBounds measures what the effects draw, while bounds stays with the item
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Dashed box: item.bounds. Solid box: item.previewBounds, which follows the grown shape.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const blob = new Path.Ellipse({ center: [280, 200], size: [180, 110], fillColor: new Color('#86a8ff') });
  const effect = blob.addEffect({ type: 'offset', parameters: { distance: 10, join: 'round' } });
  const plain = new Path.Rectangle({ rectangle: blob.bounds, strokeColor: new Color(1, 1, 1, 0.6), dashArray: [5, 5] });
  const grown = new Path.Rectangle({ rectangle: blob.previewBounds, strokeColor: new Color('#ffd166'), strokeWidth: 2 });
  const info = readout(stage);
  scope.view.onFrame = (event: { time: number }) => {
    effect.parameters = { distance: 10 + Math.sin(event.time * 1.5) * 40, join: 'round' };
    blob.rotate(0.4);
    for (const [box, rect] of [[plain, blob.bounds], [grown, blob.previewBounds]] as const) {
      box.segments[0]!.point = rect.bottomLeft;
      box.segments[1]!.point = rect.topLeft;
      box.segments[2]!.point = rect.topRight;
      box.segments[3]!.point = rect.bottomRight;
    }
    if (info) info.textContent = `bounds ${blob.bounds.width.toFixed(0)} × ${blob.bounds.height.toFixed(0)}   previewBounds ${blob.previewBounds.width.toFixed(0)} × ${blob.previewBounds.height.toFixed(0)}`;
  };
  return stage.dispose;
};

export default mount;
