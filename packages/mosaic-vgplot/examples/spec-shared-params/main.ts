// Two specs, one Map of params: the second spec reuses the first one's brush
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 170, hint: 'Brush the top histogram: the bottom scatterplot follows' });
  const { vg } = stage;

  const data = { penguins: { file: 'data/penguins.parquet' } };
  const brushSpec = {
    data,
    params: { brush: { select: 'intersect' } },
    plot: [
      { mark: 'rectY', data: { from: 'penguins' }, x: { bin: 'body_mass' }, y: { count: '' }, fill: '#667', inset: 0.5 },
      { select: 'intervalX', as: '$brush' },
    ],
    width: stage.width,
    height: stage.preview ? 80 : 150,
  };
  const scatterSpec = {
    data,
    plot: [{ mark: 'dot', data: { from: 'penguins', filterBy: '$brush' }, x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }],
    xDomain: [30, 62],
    yDomain: [12, 23],
    width: stage.width,
    height: stage.preview ? 100 : 240,
  };

  const shared = new Map();
  const top = await astToDOM(parseSpec(brushSpec as never), { api: vg, params: shared });
  const bottom = await astToDOM(parseSpec(scatterSpec as never), { api: vg, params: shared });
  stage.show(vg.vconcat(top.element, bottom.element));
  const readout = stage.readout();
  readout.textContent = `shared params: ${[...shared.keys()].join(', ')}`;

  if (stage.preview) {
    await stage.ghost.drawn(top.element);
    stage.repeat(async () => {
      await stage.ghost.sweep(top.element, [0.1, 0.2], [0.3, 0.6], 1500);
      await stage.wait(800);
      stage.ghost.brush(top.element, null);
    });
  }
  return stage.dispose;
};

export default mount;
