// A Point two ways: Cartesian x and y, or polar angle and length
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox, readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Setting angle or length moves the same point that x and y describe.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;
  const origin = new Point(280, 200);

  // The point is a vector from the origin; its polar form is two plain properties.
  const vector = new Point({ angle: -30, length: 140 });
  let spin = true;

  new Path.Circle({ center: origin, radius: 140, strokeColor: '#2f3a4a', strokeWidth: 2, dashArray: [4, 8] });
  const live = new Group();
  const text = readout(stage);

  const draw = (): void => {
    live.removeChildren();
    const tip = origin.add(vector);
    // Cartesian legs: x along the axis, then y.
    const corner = new Point(tip.x, origin.y);
    live.addChildren([
      new Path.Line({ from: origin, to: corner, strokeColor: '#ff6fb5', strokeWidth: 3, dashArray: [8, 6] }),
      new Path.Line({ from: corner, to: tip, strokeColor: '#ffc857', strokeWidth: 3, dashArray: [8, 6] }),
      new Path.Line({ from: origin, to: tip, strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round' }),
      // The angle as an arc from the x axis.
      new Path.Arc({ from: origin.add([46, 0]), through: origin.add(new Point({ angle: vector.angle / 2, length: 46 })), to: origin.add(new Point({ angle: vector.angle, length: 46 })), strokeColor: '#7cf5c0', strokeWidth: 3 }),
      new Path.Circle({ center: tip, radius: 10, fillColor: '#ffffff' }),
      new Path.Circle({ center: origin, radius: 5, fillColor: '#8a95a5' }),
    ]);
    if (text) text.textContent = `x ${vector.x.toFixed(1)}  y ${vector.y.toFixed(1)}   angle ${vector.angle.toFixed(1)}  length ${vector.length.toFixed(1)}`;
  };

  scope.view.onFrame = (event: { delta: number }) => {
    if (spin) vector.angle += event.delta * 40;
    draw();
  };
  draw();

  slider(stage, 'angle', -180, 180, 1, vector.angle, (v) => (vector.angle = v));
  slider(stage, 'length', 40, 200, 1, vector.length, (v) => (vector.length = v));
  checkbox(stage, 'spin', true, (v) => (spin = v));
  return stage.dispose;
};

export default mount;
