// denseLine over many series made in SQL, with normalize toggled by a menu
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Toggle normalization' });
  const { vg } = stage;
  await vg.coordinator().exec(`
    CREATE TEMP TABLE walks AS
    SELECT s AS id, t AS x, sum(random() - 0.5) OVER (PARTITION BY s ORDER BY t) AS y
    FROM range(300) a(s), range(120) b(t)`);

  const normalize = vg.Param.value(true);
  const plot = vg.plot(
    vg.denseLine(vg.from('walks'), { x: 'x', y: 'y', z: 'id', fill: 'density', normalize, bandwidth: 0 }),
    vg.colorScheme('viridis'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  const opts = [{ label: 'normalize: on', value: true }, { label: 'normalize: off', value: false }];
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'normalize', as: normalize, options: opts }), plot));

  if (stage.preview) stage.every(1600, () => normalize.update(!normalize.value));
  return stage.dispose;
};

export default mount;
