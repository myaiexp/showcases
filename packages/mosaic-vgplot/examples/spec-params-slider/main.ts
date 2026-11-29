// A spec with a $scale param, a slider input and a { sql } channel
import { astToDOM, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 280, hint: 'Slide the scale' });
  const { vg } = stage;

  const plot = {
    plot: [{ mark: 'dot', data: { from: 'penguins' }, x: 'flipper_length', y: { sql: 'body_mass * $scale' }, fill: 'species', r: 3 }],
    yDomain: [0, 15000],
    yLabel: 'body_mass * scale',
    grid: true,
    width: stage.width,
    height: stage.preview ? 170 : stage.height - 40,
  };
  const spec = {
    data: { penguins: { file: 'data/penguins.parquet' } },
    params: { scale: 1 },
    vconcat: stage.preview ? [plot] : [{ input: 'slider', label: 'Scale', as: '$scale', min: 0.5, max: 2.5, step: 0.05 }, plot],
  };

  const { element, params } = await astToDOM(parseSpec(spec as never), { api: vg });
  stage.show(element);
  const scale = params.get('scale')!;
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `params.get('scale').value = ${v}`;
  };
  show(scale.value);
  scale.addEventListener('value', show);
  stage.onDispose(() => scale.removeEventListener('value', show));

  if (stage.preview) {
    let t = 0;
    stage.every(500, () => scale.update(+(1.5 + Math.sin((t += 0.5))).toFixed(2) as never));
  }
  return stage.dispose;
};

export default mount;
