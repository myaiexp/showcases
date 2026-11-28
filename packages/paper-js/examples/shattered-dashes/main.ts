// A dashed spiral cut into real paths with PathItem#dash, which then scatter and fly home again
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'dash() turns what the dash pattern draws into a group of open paths, one per dash, which can move on their own.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Color } = paper;

  // A spiral, dashed: on screen this is still one path.
  const spiral = new Path({ strokeWidth: 7, strokeCap: 'round', dashArray: [18, 10] });
  for (let a = 0; a < Math.PI * 7; a += 0.25) {
    spiral.add(new Point(280 + Math.cos(a) * a * 8, 200 + Math.sin(a) * a * 8));
  }
  spiral.smooth({ type: 'continuous' });
  spiral.strokeColor = new Color('white');

  // Cut the stroke into its dashes, each a path of its own, then drop the spiral.
  const dashes = spiral.dash();
  spiral.remove();
  const home = dashes.children.map((dash, i) => {
    dash.strokeColor = new Color({ hue: (i * 4) % 360, saturation: 0.7, brightness: 1 });
    dash.applyMatrix = false;
    const out = dash.position.subtract(new Point(280, 200));
    return { from: dash.position.clone(), to: dash.position.add(out.normalize(80 + Math.random() * 160)), spin: Math.random() * 720 - 360 };
  });

  let period = 5;
  scope.view.onFrame = (event: { time: number }) => {
    // 0 → 1 → 0 with rests at both ends: together, burst, together.
    const phase = (event.time % period) / period;
    const k = Math.max(0, Math.sin(phase * Math.PI * 2 - Math.PI / 2) * 1.2 - 0.2) / 1;
    const e = k * k * (3 - 2 * k);
    dashes.children.forEach((dash, i) => {
      const h = home[i]!;
      dash.position = h.from.add(h.to.subtract(h.from).multiply(e));
      dash.rotation = h.spin * e;
    });
  };

  slider(stage, 'cycle s', 2, 10, 0.5, period, (v) => (period = v));
  return stage.dispose;
};

export default mount;
