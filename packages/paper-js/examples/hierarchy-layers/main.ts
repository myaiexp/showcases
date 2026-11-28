// Layers and groups: a Group transforms its children together, a Layer is a top-level stack
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Two layers: a back one with a rotating group of three circles, and a front one with a bar that stays put.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Layer, Color } = paper;

  // The first (active) layer holds a group; its circles move as one.
  const group = new Group();
  for (let i = 0; i < 3; i++) group.addChild(new Path.Circle({ center: [280 + (i - 1) * 110, 200], radius: 46, fillColor: new Color({ hue: 190 + i * 50, saturation: 0.7, brightness: 1 }) }));
  group.addChild(new Path.Line({ from: [170, 200], to: [390, 200], strokeColor: '#ffffff', strokeWidth: 4 }));

  // new Layer() becomes the active layer; later items land in it, above the first.
  const front = new Layer();
  new Path.Rectangle({ point: [60, 190], size: [440, 20], radius: 10, fillColor: new Color(1, 1, 1, 0.18) });
  front.activate();

  scope.view.onFrame = (event: { time: number }) => {
    group.rotate(1.2, new paper.Point(280, 200));
    group.children[0]!.opacity = 0.55 + Math.sin(event.time * 2) * 0.45;
    front.opacity = 0.6 + Math.sin(event.time) * 0.4;
  };
  return stage.dispose;
};

export default mount;
