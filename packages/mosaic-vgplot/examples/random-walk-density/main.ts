// A thousand random walks made in SQL, drawn as a line-density raster
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 380 });
  const { vg } = stage;

  // 1,000 walks of 500 steps each: 500,000 rows generated inside DuckDB (fewer in a card).
  const [walks, steps] = stage.preview ? [300, 300] : [1000, 500];
  await vg.coordinator().exec([
    'SELECT setseed(0.42)',
    `CREATE TEMP TABLE walks AS
       SELECT s, t, sum(random() - 0.5) OVER (PARTITION BY s ORDER BY t) AS v
       FROM range(${walks}) AS a(s), range(${steps}) AS b(t)`,
  ]);

  // normalize divides each walk's weight by the cells it fills per column, so steep lines
  // don't dominate; turning it off shows raw overlap instead.
  const normalize = vg.Param.value(true);
  const bandwidth = vg.Param.value(0);

  const plot = vg.plot(
    vg.denseLine(vg.from('walks'), { x: 't', y: 'v', z: 's', fill: 'density', normalize, bandwidth }),
    vg.colorScheme('turbo'),
    vg.colorScale('symlog'),
    vg.xLabel('Step'),
    vg.yLabel('Position'),
    vg.width(stage.width),
    vg.height(stage.height),
  );

  if (stage.preview) {
    stage.show(plot);
    stage.every(2600, () => normalize.update(!normalize.value));
  } else {
    stage.show(
      vg.vconcat(
        vg.hconcat(
          vg.menu({ label: 'Normalize', as: normalize, options: [true, false], value: true }),
          vg.slider({ label: 'Bandwidth', as: bandwidth, min: 0, max: 10, step: 0.5 }),
        ),
        plot,
      ),
    );
  }
  return stage.dispose;
};

export default mount;
