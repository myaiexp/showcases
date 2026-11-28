// Brush the axes of parallel coordinates: brushAxisHighlight keeps lines inside every brush
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const fields = ['economy (mpg)', 'cylinders', 'displacement (cc)', 'power (hp)', 'weight (lb)', '0-60 mph (s)', 'year'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('cars3.csv');

    // A white halo keeps axis text readable where it crosses the lines.
    const axis = {
      zIndex: 1,
      titlePosition: 'right',
      line: true,
      style: {
        labelStroke: '#18181b',
        labelLineWidth: 4,
        labelFontSize: stage.preview ? 0 : 10,
        titleStroke: '#18181b',
        titleLineWidth: 4,
        titleFontSize: stage.preview ? 0 : 10,
        titleTransform: 'translate(-50%, 0) rotate(-90)',
        lineStroke: '#aaa',
        tickStroke: '#aaa',
        lineLineWidth: 1,
      },
    };

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'line',
      data,
      // A parallel coordinate gives every field in `position` its own vertical axis.
      coordinate: { type: 'parallel' },
      encode: { position: fields, color: 'weight (lb)' },
      style: { lineWidth: 1.2, strokeOpacity: 0.5 },
      scale: { color: { type: 'sequential', palette: 'brBG', offset: (t: number) => 1 - t } },
      legend: stage.preview ? false : { color: { length: 300, position: 'top' } },
      axis: Object.fromEntries(fields.map((_, i) => [`position${i === 0 ? '' : i}`, axis])),
      state: { active: { lineWidth: 1.8, strokeOpacity: 1 }, inactive: { stroke: '#555', strokeOpacity: 0.15 } },
      interaction: { tooltip: false, brushAxisHighlight: { maskFill: '#fff', maskFillOpacity: 0.2 } },
    });
    await chart.render();

    if (stage.preview) {
      // Selections are per axis, in that field's units; undefined leaves an axis unbrushed.
      const steps = [
        [[25, 46]],
        [[25, 46], undefined, undefined, [40, 90]],
        [undefined, undefined, [300, 460]],
        [undefined, undefined, undefined, undefined, [3500, 5200]],
      ];
      stage.every(1400, (i) => chart.emit('brushAxis:highlight', { data: { selection: steps[i % steps.length] } }));
    }
  });

export default mount;
