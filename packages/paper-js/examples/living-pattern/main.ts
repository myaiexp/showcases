// One vector tile repeated by pattern colours in three shapes: animate the tile, every copy follows
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'All three pattern colours share one PatternDefinition: turning its flower turns every tile.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Point, Rectangle, Color, Matrix, PatternDefinition } = paper;

  // The tile: a small flower, 36 × 36, built around (18, 18).
  const petals = new Group();
  for (let i = 0; i < 5; i++) {
    const petal = new Path.Ellipse({ center: [18, 9], radius: [5, 8], fillColor: new Color('#ff8fab') });
    petal.rotate(i * 72, new Point(18, 18));
    petals.addChild(petal);
  }
  const heart = new Path.Circle({ center: [18, 18], radius: 4, fillColor: new Color('#ffe066') });
  const flower = new Group([petals, heart]);
  // The item leaves the scene graph and becomes the pattern's tile content.
  const pattern = new PatternDefinition(flower, { tile: new Rectangle(0, 0, 36, 36), spacing: [4, 4] });

  const blob = new Path.Circle({ center: [150, 200], radius: 120 });
  blob.fillColor = new Color(pattern);
  blob.strokeColor = new Color('#ffd6e0');
  blob.strokeWidth = 3;

  const star = new Path.Star({ center: [410, 140], points: 6, radius1: 50, radius2: 105 });
  star.fillColor = new Color(pattern, new Matrix().scale(0.6).rotate(30, new Point(0, 0)));

  const band = new Path.Rectangle({ point: [300, 270], size: [230, 100], radius: 24 });
  band.fillColor = new Color('#20263a');
  // A stroke can take a pattern too.
  band.strokeColor = new Color(pattern, new Matrix().scale(0.5));
  band.strokeWidth = 22;

  let spin = 40;
  scope.view.onFrame = (event: { time: number; delta: number }) => {
    // Changing the shared tile changes every pattern colour that uses it.
    petals.rotate(spin * event.delta, new Point(18, 18));
    for (const petal of petals.children) {
      petal.fillColor = new Color({ hue: 330 + Math.sin(event.time) * 40, saturation: 0.45, brightness: 1 });
    }
    heart.scaling = new Point(1, 1).multiply(1 + Math.sin(event.time * 3) * 0.25);
    star.rotate(-0.3);
  };
  heart.applyMatrix = false;

  slider(stage, 'spin °/s', -180, 180, 10, spin, (v) => (spin = v));
  return stage.dispose;
};

export default mount;
