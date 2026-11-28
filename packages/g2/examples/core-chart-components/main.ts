// A chart with its components switched on one by one: title and subtitle, axes, legend, labels, a scrollbar and a slider
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const states = (await csv('stateages.csv')).filter((d) => d.age === '<10').sort((a, b) => b.population - a.population).slice(0, 8);
      const parts = { title: true, labels: true, scrollbar: false, slider: false, legend: true } as const;
      type Parts = { -readonly [K in keyof typeof parts]: boolean };
      const draw = (on: Parts) => {
        chart.clear();
        chart.options({
          type: 'interval',
          data: states,
          encode: { x: 'state', y: 'population', color: 'state' },
          title: on.title && !stage.preview ? { title: 'Population under ten', subtitle: 'by state' } : undefined,
          labels: on.labels ? [{ text: 'population', formatter: '~s', fontSize: 10, fill: '#ddd' }] : [],
          scrollbar: on.scrollbar ? { x: {} } : undefined,
          slider: on.slider ? { x: true } : undefined,
          legend: on.legend && !stage.preview ? { color: { layout: { justifyContent: 'center' } } } : false,
          axis: { y: { labelFormatter: '~s' }, x: { label: !stage.preview } },
        } as any);
        return chart.render();
      };
      const on: Parts = { ...parts };
      if (stage.bar) {
        for (const key of Object.keys(on) as (keyof Parts)[]) toggle(stage.bar, key, on[key], (v) => void draw({ ...on, [key]: (on[key] = v) }));
      }
      await draw(on);
    },
  );

export default mount;
