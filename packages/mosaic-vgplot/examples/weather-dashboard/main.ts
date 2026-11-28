// Seattle weather: a brushed scatter and clickable bars filter each other
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Drag across the scatter plot; click a bar or a legend entry (shift-click for more)',
  });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  // Two selections: the brush filters the bars, a click on bars or legend filters the dots.
  const range = vg.Selection.intersect();
  const click = vg.Selection.single();

  const domain = ['sun', 'fog', 'drizzle', 'rain', 'snow'];
  const colors = ['#e7ba52', '#a7a7a7', '#aec7e8', '#1f77b4', '#9467bd'];
  const h = stage.preview ? 110 : 300;

  const scatter = vg.plot(
    vg.dot(vg.from('weather', { filterBy: click }), {
      x: vg.dateMonthDay('date'),
      y: 'temp_max',
      fill: 'weather',
      r: 'precipitation',
      fillOpacity: 0.7,
    }),
    vg.intervalX({ as: range }),
    vg.highlight({ by: range, fill: '#555', fillOpacity: 0.25 }),
    vg.colorLegend({ as: click, columns: 1 }),
    vg.xTickFormat('%b'),
    vg.xLabel(null),
    vg.yLabel('Max temperature (°C)'),
    vg.colorDomain(domain),
    vg.colorRange(colors),
    vg.rDomain(vg.Fixed),
    vg.rRange([2, 10]),
    vg.width(stage.width - 90),
    vg.height(h),
  );

  const bars = vg.plot(
    // A faint full count behind the filtered count, so the brushed share reads at a glance.
    vg.barX(vg.from('weather'), { x: vg.count(), y: 'weather', fill: '#888', fillOpacity: 0.2 }),
    vg.barX(vg.from('weather', { filterBy: range }), { x: vg.count(), y: 'weather', fill: 'weather' }),
    vg.toggleY({ as: click }),
    vg.highlight({ by: click }),
    vg.xDomain(vg.Fixed),
    vg.yDomain(domain),
    vg.yLabel(null),
    vg.colorDomain(domain),
    vg.colorRange(colors),
    vg.width(stage.width - 90),
    vg.height(stage.preview ? 80 : 140),
  );

  stage.show(vg.vconcat(scatter, bars));

  if (stage.preview) {
    await stage.ghost.drawn(bars);
    stage.repeat(async () => {
      await stage.ghost.sweep(scatter, [0.4, 0.45], [0.35, 0.7], 1600);
      await stage.wait(1200);
      stage.ghost.brush(scatter, null);
      const rain = stage.ghost.items(bars, 1)[3];
      if (rain) stage.ghost.tap(rain);
      await stage.wait(1800);
      if (rain) stage.ghost.tap(rain);
    });
  }
  return stage.dispose;
};

export default mount;
