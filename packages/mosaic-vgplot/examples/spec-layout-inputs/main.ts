// A dashboard written as nested JSON: menu, slider, plot and table
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 360, hint: 'Pick an island; size the dots' });
  const { vg } = stage;

  const spec = {
    data: { penguins: { file: 'data/penguins.parquet' } },
    params: { island: { select: 'single' }, size: 3 },
    vconcat: [
      {
        hconcat: [
          { input: 'menu', label: 'Island', from: 'penguins', column: 'island', as: '$island' },
          { hspace: 20 },
          { input: 'slider', label: 'Size', as: '$size', min: 1, max: 8, step: 1 },
        ],
      },
      { vspace: 6 },
      {
        plot: [{ mark: 'dot', data: { from: 'penguins', filterBy: '$island' }, x: 'bill_length', y: 'bill_depth', fill: 'species', r: '$size' }],
        xDomain: [30, 62],
        yDomain: [12, 23],
        width: stage.width,
        height: stage.preview ? 110 : 220,
      },
      stage.preview
        ? { vspace: 0 }
        : { input: 'table', from: 'penguins', filterBy: '$island', columns: ['species', 'island', 'bill_length', 'body_mass'], height: 110, width: { species: 90, island: 90, bill_length: 90, body_mass: 90 } },
    ],
  };

  const { element, params } = await astToDOM(parseSpec(spec as never), { api: vg });
  stage.show(element);

  if (stage.preview) {
    const menu = element.querySelector('.input')!;
    const size = params.get('size')!;
    let i = 0;
    await stage.wait(900);
    stage.every(1000, () => {
      i += 1;
      stage.ghost.pick(menu, i % 4);
      size.update((2 + (i % 5)) as never);
    });
  }
  return stage.dispose;
};

export default mount;
