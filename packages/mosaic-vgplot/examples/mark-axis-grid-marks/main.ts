// Explicit axis and grid marks replace the built-in axes
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.gridX({ stroke: '#fff', strokeOpacity: 0.12 }),
    vg.gridY({ stroke: '#fff', strokeOpacity: 0.12 }),
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fx: 'species', fill: 'species', r: 2.5 }),
    vg.axisX({ anchor: 'bottom', label: 'flipper length (mm)' }),
    vg.axisY({ anchor: 'right', label: 'body mass (g)' }),
    vg.axisFx({ anchor: 'top', label: null }),
    vg.frame({ stroke: '#555' }),
    vg.xAxis(null),
    vg.yAxis(null),
    vg.fxAxis(null),
    vg.margins({ left: 14, right: 56, top: 30, bottom: 40 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
