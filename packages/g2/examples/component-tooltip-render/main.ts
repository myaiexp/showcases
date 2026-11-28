// A tooltip drawn by a custom render function: it returns a DOM element built per hover
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('penguins.csv')).filter((d) => d.body_mass_g !== null);

    // render gets the hovered title and items and returns the tooltip body. A string would be
    // set as innerHTML; an element is inserted as it is, so text stays text.
    const render = (_event: unknown, { items }: { items: any[] }) => {
      const card = document.createElement('div');
      card.className = 'penguin-tip';
      for (const item of items) {
        const row = document.createElement('div');
        const swatch = document.createElement('i');
        swatch.style.background = item.color;
        const name = document.createElement('span');
        name.textContent = item.name;
        const value = document.createElement('b');
        value.textContent = String(item.value);
        row.append(swatch, name, value);
        card.append(row);
      }
      return card;
    };

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'point',
      data,
      encode: { x: 'flipper_length_mm', y: 'body_mass_g', color: 'species', shape: 'point' },
      axis: { x: { title: 'flipper (mm)' }, y: { title: 'mass (g)' } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      // items list which fields the tooltip shows; render decides how they look.
      tooltip: {
        items: [
          { field: 'species', name: 'species' },
          { field: 'island', name: 'island' },
          { field: 'body_mass_g', name: 'mass', valueFormatter: (v: number) => `${v} g` },
          { field: 'flipper_length_mm', name: 'flipper', valueFormatter: (v: number) => `${v} mm` },
        ],
      },
      interaction: { tooltip: { render, css: { '.g2-tooltip': { background: 'transparent', 'box-shadow': 'none', padding: '0' } } } },
    });
    await chart.render();

    if (stage.preview) {
      const picks = data.filter((_, i) => i % 37 === 0);
      stage.every(1200, (i) => {
        const d = picks[i % picks.length]!;
        chart.emit('tooltip:show', { data: { data: { flipper_length_mm: d.flipper_length_mm, body_mass_g: d.body_mass_g } } });
      });
    }
  });

export default mount;
