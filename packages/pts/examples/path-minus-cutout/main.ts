// Path.minusFront cuts moving shapes out of a plate; Path.minusBack keeps only what the plate leaves of the shape
import { CanvasSpace, Color, Path, Polygon, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The plate is first (back), the cutters follow. minusBack instead keeps the last shape, the square on the pointer, outside everything else.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let mode: 'minusFront' | 'minusBack' = 'minusFront';

  space.add((time) => {
    const t = time / 1000;
    const s = Math.min(space.width, space.height);
    const plate = Polygon.rectangle(space.center, space.width * 0.78, space.height * 0.7);
    const cutters: Group[] = [
      Polygon.fromCenter(space.center.$add([Math.cos(t * 0.7) * s * 0.28, Math.sin(t * 0.9) * s * 0.15]), s * 0.14, 6),
      Polygon.fromCenter(space.center.$add([Math.sin(t * 0.5) * s * 0.35, Math.cos(t * 0.6) * s * 0.2]), s * 0.1, 3),
      Polygon.fromCenter(space.pointer, s * 0.12, 4),
    ];
    cutters[1]!.rotate2D(t, cutters[1]![0]!);

    // minusFront subtracts every later shape from the first: the plate with holes.
    // minusBack subtracts every earlier shape from the last: what the pointer's square keeps outside the others.
    const list = [plate, ...cutters];
    const rings = Path[mode](list);

    form.strokeOnly('rgba(255,255,255,0.18)', 1).polygons([plate, ...cutters]);
    form.fill(Color.oklch(0.66, 0.14, 215).toMode('rgb', true).hex).stroke('#e6f7ff', 2.5).compound(rings);
    stage.info(`Path.${mode}([${list.length} shapes]) → ${rings.length} rings (outlines then holes)`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1 });
  stage.select('Operation', {
    options: [{ value: 'minusFront', label: 'minusFront: plate minus the cutters' }, { value: 'minusBack', label: 'minusBack: front shape minus the rest' }],
    value: mode,
    onChange: (v) => (mode = v as typeof mode),
  });
  stage.every(3500, () => {
    if (stage.preview) mode = mode === 'minusFront' ? 'minusBack' : 'minusFront';
  });
  stage.say(stage.preview ? 'Path.minusFront / minusBack' : 'Path.minusFront([plate, ...cutters]) → form.compound(rings)');
  return stage.dispose;
};

export default mount;
