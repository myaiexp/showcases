// params: { brush: { select: 'crossfilter' } } wires two histograms together
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 170, hint: 'Brush either histogram' });
  const { vg } = stage;

  const histogram = (column: string, fill: string) => ({
    plot: [
      { mark: 'rectY', data: { from: 'penguins', filterBy: '$brush' }, x: { bin: column }, y: { count: '' }, fill, inset: 0.5 },
      { select: 'intervalX', as: '$brush' },
    ],
    xLabel: column,
    width: stage.width,
    height: stage.preview ? 90 : stage.height,
  });
  const spec = {
    data: { penguins: { file: 'data/penguins.parquet' } },
    params: { brush: { select: 'crossfilter' } },
    vconcat: [histogram('body_mass', 'steelblue'), histogram('flipper_length', 'tomato')],
  };

  const { element } = await astToDOM(parseSpec(spec as never), { api: vg });
  stage.show(element);

  if (stage.preview) {
    const plots = [...element.querySelectorAll('*')].filter((n) => (n as { value?: { interactors?: unknown } }).value?.interactors);
    await stage.ghost.drawn(plots[0]!);
    stage.repeat(async () => {
      await stage.ghost.sweep(plots[0]!, [0.1, 0.2], [0.3, 0.6], 1400);
      await stage.wait(700);
      await stage.ghost.sweep(plots[1]!, [0.5, 0.6], [0.4, 0.9], 1400);
      await stage.wait(700);
      stage.ghost.brush(plots[0]!, null);
      stage.ghost.brush(plots[1]!, null);
    });
  }
  return stage.dispose;
};

export default mount;
