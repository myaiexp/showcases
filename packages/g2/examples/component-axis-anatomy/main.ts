// Every part of an axis, styled: line with arrow, ticks, labels, grid and title
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('temperatures3.csv'); // date, high, low
    const parts = { line: true, tick: true, label: true, grid: true, title: true };

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = () => {
      // Each part of an axis is switched by its own key and styled by keys with its prefix.
      const axis = {
        line: parts.line,
        arrow: parts.line,
        lineStroke: '#f4bb51',
        lineLineWidth: 2,
        lineArrowSize: 8,
        tick: parts.tick,
        tickLength: 8,
        tickStroke: '#f4bb51',
        tickLineWidth: 2,
        label: parts.label,
        labelFill: '#e4e4e7',
        labelFontSize: 11,
        grid: parts.grid,
        gridStroke: '#4ea1ff',
        gridStrokeOpacity: 0.25,
        gridLineDash: [4, 4],
        titleFill: '#f4bb51',
        titleFontWeight: 'bold',
      };
      chart.options({
        type: 'area',
        data,
        encode: { x: 'date', y: 'low', y1: 'high', shape: 'smooth' },
        style: { fill: '#4ea1ff', fillOpacity: 0.35 },
        axis: {
          x: { ...axis, title: parts.title ? 'date' : false, labelFormatter: (d: Date) => d.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) },
          y: { ...axis, title: parts.title ? 'temperature (°F)' : false },
        },
      });
      return chart.render();
    };
    await draw();

    if (stage.bar) {
      for (const key of Object.keys(parts) as (keyof typeof parts)[]) {
        toggle(stage.bar, key, true, (v) => {
          parts[key] = v;
          void draw();
        });
      }
    }
  });

export default mount;
