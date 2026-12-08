// Path.crop uses the last shape as a mask: a circle on the pointer reveals only the faces beneath it
import { CanvasSpace, Color, Path, Polygon, Pt, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Crossing bars sit under a mask. Path.crop keeps their faces inside the circle and drops the mask itself.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();

  let size = 0.22;

  space.add((time) => {
    const t = time / 1000;
    const s = Math.min(space.width, space.height);
    const c = space.center;
    // bars that cross: a few long rectangles at different angles
    const bars: Group[] = Array.from({ length: 6 }, (_, i) => {
      const at = c.$add([Math.sin(t * 0.3 + i) * s * 0.25, Math.cos(t * 0.25 + i * 1.3) * s * 0.2]);
      const bar = Polygon.rectangle(at, space.width * 0.9, s * 0.07);
      bar.rotate2D(i * 0.55 + t * 0.15, at);
      return bar;
    });
    const mask = Polygon.fromCenter(space.pointer, s * size, 48);

    // the faint full picture, then only the cropped part at full strength
    bars.forEach((b, i) => form.fillOnly(Color.oklch(0.5, 0.1, i * 55).toMode('rgb', true).hex + '30').polygon(b));
    const faces = Path.crop([...bars, mask]); // last shape is the mask
    faces.forEach((face, i) => form.fill(Color.oklch(0.55 + (i % 3) * 0.1, 0.16, (i * 47) % 360).toMode('rgb', true).hex).stroke('#0d1018', 1.5).compound(face));
    form.strokeOnly('rgba(255,255,255,0.6)', 2).polygon(mask);
    form.fillOnly('#fff').point(new Pt(space.pointer), 2.5, 'circle');
    stage.info(`Path.crop([${bars.length} bars, mask]) → ${faces.length} faces inside the mask`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1 });
  stage.slider('Mask size', { min: 0.1, max: 0.45, step: 0.01, value: size, onInput: (v) => (size = v) });
  stage.say(stage.preview ? 'Path.crop([...shapes, mask])' : 'Path.crop([...bars, mask]) → form.compound(face)');
  return stage.dispose;
};

export default mount;
