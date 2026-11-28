// Effects: an instance's parameters and visible flag change live, one item at a time
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox, select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each shape has its own offset instance. instance.parameters = {…} edits it, instance.visible switches it off.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const shapes = [
    new Path.Rectangle({ center: [110, 200], size: [110, 110], radius: 6 }),
    new Path.Star({ center: [280, 200], points: 5, radius1: 40, radius2: 80 }),
    new Path.Rectangle({ center: [450, 200], size: [120, 90], radius: 30 }),
  ];
  const instances = shapes.map((shape, i) => {
    shape.fillColor = new Color({ hue: 20 + i * 110, saturation: 0.6, brightness: 1 });
    return shape.addEffect({ type: 'offset', parameters: { distance: 16, join: 'miter' } });
  });
  let distance = 16;
  let join: 'miter' | 'round' | 'bevel' = 'miter';
  const apply = (): void => instances.forEach((inst) => (inst.parameters = { distance, join, miterLimit: 10 }));
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) {
      distance = 4 + (Math.sin(event.time * 1.4) + 1) * 14;
      instances[1]!.visible = Math.sin(event.time * 0.7) > -0.3;
      apply();
    }
  };
  slider(stage, 'distance', -20, 40, 1, distance, (v) => ((distance = v), apply()));
  select(stage, 'join', ['miter', 'round', 'bevel'] as const, (v) => ((join = v), apply()), join);
  checkbox(stage, 'star effect visible', true, (v) => (instances[1]!.visible = v));
  return stage.dispose;
};

export default mount;
