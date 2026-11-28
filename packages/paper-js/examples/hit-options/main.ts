// Hit test: project.hitTest options (fill, stroke, segments, handles, tolerance) and the HitResult type
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox, readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A pointer (your mouse, or an automatic one) is tested against three shapes. The result type says what it touched.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const disc = new Path.Circle({ center: [120, 200], radius: 80, fillColor: new Color(1, 1, 1, 0.12), strokeColor: new Color(1, 1, 1, 0.6), strokeWidth: 6 });
  const star = new Path.Star({ center: [290, 200], points: 5, radius1: 40, radius2: 90, strokeColor: new Color('#9bd0ff'), strokeWidth: 3 });
  const curve = new Path({ strokeColor: new Color('#ffb86b'), strokeWidth: 3 });
  curve.add([400, 280], [450, 100], [520, 300]);
  curve.smooth();
  curve.fullySelected = true;
  const options = { fill: true, stroke: true, segments: true, handles: true, tolerance: 6 };
  const marker = new Path.Circle({ center: [0, 0], radius: 7, strokeColor: new Color('white'), strokeWidth: 2 });
  const dot = new Path.Circle({ center: [0, 0], radius: 4, fillColor: new Color('#ff6b8b') });
  const info = readout(stage);
  let mouse: paper.Point | null = null;
  scope.view.onMouseMove = (e: { point: paper.Point }) => (mouse = e.point);
  scope.view.onMouseLeave = () => (mouse = null);
  scope.view.onFrame = (event: { time: number }) => {
    const p = mouse ?? new Point(290 + Math.cos(event.time * 0.7) * 220, 200 + Math.sin(event.time * 1.9) * 80);
    marker.position = p;
    const hit = scope.project.hitTest(p, { ...options, match: (h: paper.HitResult) => h.item !== marker && h.item !== dot });
    for (const s of [disc, star]) s.strokeColor = new Color(s === disc ? 1 : 0.6, s === disc ? 1 : 0.8, 1, 0.6);
    marker.fillColor = hit ? new Color({ hue: 150, saturation: 0.6, brightness: 1, alpha: 0.5 }) : null;
    dot.visible = !!hit;
    if (hit) {
      dot.position = hit.point;
      hit.item.strokeColor = new Color('#7cf0c5');
    }
    if (info) info.textContent = hit ? `type "${hit.type}" on ${hit.item.className}` : 'no hit';
  };
  for (const key of ['fill', 'stroke', 'segments', 'handles'] as const) checkbox(stage, key, true, (v) => (options[key] = v));
  slider(stage, 'tolerance', 0, 30, 1, options.tolerance, (v) => (options.tolerance = v));
  return stage.dispose;
};

export default mount;
