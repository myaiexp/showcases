// plotDefaults: shared width, height and grids for two plots
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 220, hint: 'Both plots take their size and grid from plotDefaults' });
  const { vg } = stage;

  const spec = {
    meta: { title: 'Two penguin plots', description: 'Size and grids come from plotDefaults.' },
    data: { penguins: { file: 'data/penguins.parquet' } },
    plotDefaults: { width: Math.floor(stage.width / 2) - 8, height: stage.preview ? 150 : 240, grid: true },
    hconcat: [
      { plot: [{ mark: 'dot', data: { from: 'penguins' }, x: 'bill_length', y: 'bill_depth', fill: 'species', r: 2.5 }] },
      { plot: [{ mark: 'rectY', data: { from: 'penguins' }, x: { bin: 'body_mass' }, y: { count: '' }, fill: 'steelblue', inset: 0.5 }] },
    ],
  };

  const ast = parseSpec(spec as never);
  const { element } = await astToDOM(ast, { api: vg });
  stage.show(element);
  const readout = stage.readout();
  readout.textContent = `ast.meta.title = "${(ast.meta as { title?: string }).title}"`;

  if (stage.preview) {
    const plots = [...element.querySelectorAll('svg')];
    let t = 0;
    stage.every(600, () => {
      t += 1;
      plots.forEach((p) => p.style.opacity = String(t % 2 ? 1 : 0.65));
    });
  }
  return stage.dispose;
};

export default mount;
