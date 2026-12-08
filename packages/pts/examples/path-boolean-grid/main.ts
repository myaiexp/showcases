// One star and one circle through every Path operation at once: unite, intersect, exclude, minusFront, minusBack, divide
import { CanvasSpace, Color, Path, Polygon, Pt, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Shapes are listed back to front: the star is behind, the circle in front. Each cell runs a different Path call on the same pair.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const star = (c: Pt, r: number, spin: number): Group => {
    const outer = Polygon.fromCenter(c, r, 5);
    const inner = Polygon.fromCenter(c, r * 0.45, 5);
    outer.rotate2D(spin, c);
    inner.rotate2D(spin + Math.PI / 5, c);
    return outer.map((p, i) => [p, inner[i]!]).flat() as unknown as Group;
  };

  const ops = ['unite', 'intersect', 'exclude', 'minusFront', 'minusBack', 'divide'] as const;

  space.add((time) => {
    const t = time / 1000;
    const cols = 3;
    const rows = 2;
    const cw = space.width / cols;
    const ch = space.height / rows;
    const r = Math.min(cw, ch) * 0.3;
    ops.forEach((op, i) => {
      const c = new Pt((i % cols) * cw + cw / 2, Math.floor(i / cols) * ch + ch / 2 + 6);
      const a = star(c.$add([Math.cos(t) * r * 0.25, 0]), r, t * 0.4);
      const b = Polygon.fromCenter(c.$add([Math.sin(t * 0.8) * r * 0.9, Math.cos(t * 0.8) * r * 0.5]), r * 0.62, 32);
      form.strokeOnly('rgba(255,255,255,0.18)', 1).polygons([a, b]);

      const hue = i * 55 + 190;
      const colour = (k: number): string => Color.oklch(0.7, 0.15, hue + k * 40).toMode('rgb', true).hex + 'cc';
      if (op === 'divide') {
        // divide returns faces: each is a list of rings (outline, then holes)
        Path.divide([a, b]).forEach((face, k) => form.fill(colour(k * 3)).stroke('#fff', 1.5).compound(face));
      } else {
        form.fill(colour(0)).stroke('#fff', 2).compound(Path[op]([a, b]));
      }
      form.font(stage.preview ? 10 : 13).fillOnly('#f4f1e8').text([c.x - cw / 2 + 8, c.y - ch / 2 + (stage.preview ? 10 : 14)], `Path.${op}`);
    });
  });

  space.bindMouse().bindTouch().play();
  stage.say(stage.preview ? 'Path.unite … Path.divide' : 'Path.op([star, circle]) → form.compound(rings)');
  return stage.dispose;
};

export default mount;
