// parseSpec + astToDOM: a histogram with a brush, from a JSON spec
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 240, hint: 'Brush the histogram' });
  const { vg } = stage;

  const spec = {
    meta: { title: 'Penguin body mass' },
    data: { penguins: { file: 'data/penguins.parquet' } },
    params: { brush: { select: 'intersect' } },
    plot: [
      { mark: 'rectY', data: { from: 'penguins' }, x: { bin: 'body_mass' }, y: { count: '' }, fill: 'steelblue', inset: 0.5 },
      { select: 'intervalX', as: '$brush' },
    ],
    xLabel: 'body_mass',
    width: stage.width,
    height: stage.preview ? 170 : stage.height,
  };

  const ast = parseSpec(spec as never);
  const { element, params } = await astToDOM(ast, { api: vg });
  stage.show(element);

  const brush = params.get('brush')!;
  const readout = stage.readout();
  const show = (): void => {
    readout.textContent = `params.get('brush').value = ${JSON.stringify(brush.value ?? null)}`;
  };
  show();
  brush.addEventListener('value', show);
  stage.onDispose(() => brush.removeEventListener('value', show));

  if (stage.preview) {
    await stage.ghost.drawn(element);
    stage.repeat(async () => {
      await stage.ghost.sweep(element, [0.1, 0.25], [0.3, 0.7], 1500);
      await stage.wait(800);
      stage.ghost.brush(element, null);
    });
  }
  return stage.dispose;
};

export default mount;
