// Circles orbiting on their own paths, merged into one shape by Path.unite and drawn with form.compound
import { CanvasSpace, Color, Path, Polygon, Pt, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

type Op = 'unite' | 'exclude' | 'intersect' | 'minusFront';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The pointer carries one more circle. Pick a Path operation to see how the same circles combine.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const count = stage.preview ? 6 : 9;
  const sides = stage.preview ? 24 : 40;
  let op: Op = 'unite';
  let showCircles = true;

  space.add((time) => {
    const t = time / 1000;
    const s = Math.min(space.width, space.height);

    // Each circle orbits its own centre, at its own speed and radius.
    const discs: Group[] = [];
    for (let i = 0; i < count; i++) {
      const a = t * (0.35 + i * 0.07) + i * 2.1;
      const cx = space.center.x + Math.cos(a) * s * (0.14 + 0.025 * i) * 1.5;
      const cy = space.center.y + Math.sin(a * 1.3 + i) * s * (0.1 + 0.02 * i);
      discs.push(Polygon.fromCenter([cx, cy], s * (0.12 + 0.016 * (i % 4)), sides));
    }
    discs.push(Polygon.fromCenter(space.pointer, s * 0.15, sides));

    // One call merges every polygon; the result is a list of rings (outer outlines, then holes).
    const rings = Path[op](discs);

    const hue = (t * 20) % 360;
    const fill = Color.oklch(0.7, 0.16, hue).toMode('rgb', true).hex;
    const edge = Color.oklch(0.92, 0.1, hue + 40).toMode('rgb', true).hex;
    if (showCircles) form.strokeOnly('rgba(255,255,255,0.18)', 1).polygons(discs);
    form.fill(fill + 'dd').stroke(edge, 3, 'round').compound(rings);
    stage.info(`Path.${op}([${discs.length} circles]) → ${rings.length} ring${rings.length === 1 ? '' : 's'}, ${rings.reduce((n, r) => n + r.length, 0)} points`);
    stage.say(`Path.${op}(circles) → compound`);
    form.fillOnly('#fff').point(new Pt(space.pointer), 3, 'circle');
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9 });

  stage.select('Operation', {
    options: [
      { value: 'unite', label: 'Path.unite' },
      { value: 'exclude', label: 'Path.exclude' },
      { value: 'intersect', label: 'Path.intersect' },
      { value: 'minusFront', label: 'Path.minusFront' },
    ],
    value: op,
    onChange: (v) => (op = v as Op),
  });
  stage.toggle('Show circles', { checked: showCircles, onChange: (v) => (showCircles = v) });
  // The card cycles through operations so it shows more than the merge.
  if (stage.preview) stage.every(3500, (i) => (op = (['exclude', 'minusFront', 'intersect', 'unite'] as Op[])[i % 4]!));
  return stage.dispose;
};

export default mount;
