// data: { athletes: { file, select, where }, tall: "SELECT ... FROM athletes" }
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 320, hint: 'Athletes over 1.95 m, by sport' });
  const { vg } = stage;

  const spec = {
    data: {
      athletes: { file: 'data/athletes.parquet', select: ['name', 'sex', 'sport', 'height'], where: 'height IS NOT NULL' },
      tall: 'SELECT * FROM athletes WHERE height > 1.95',
    },
    params: { sex: { select: 'single' } },
    vconcat: [
      { input: 'menu', label: 'Sex', from: 'tall', column: 'sex', as: '$sex' },
      {
        plot: [{ mark: 'barX', data: { from: 'tall', filterBy: '$sex' }, y: 'sport', x: { count: '' }, fill: 'steelblue', sort: { y: '-x' } }],
        yLabel: null,
        marginLeft: 100,
        width: stage.width,
        height: stage.preview ? 150 : 300,
      },
    ],
  };

  const { element } = await astToDOM(parseSpec(spec as never), { api: vg });
  stage.show(element);

  if (stage.preview) {
    let i = 0;
    await stage.wait(900);
    stage.every(1300, () => stage.ghost.pick(element.querySelector('.input')!, ++i % 3));
  }
  return stage.dispose;
};

export default mount;
