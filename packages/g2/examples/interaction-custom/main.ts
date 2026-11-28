// A custom interaction registered by name: outline the element under the pointer
import { Chart, ELEMENT_CLASS_NAME, PLOT_CLASS_NAME, register } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { mountChart } from '../../shared/stage.ts';

// register() is page-wide, so the name carries a prefix no other example uses. An interaction
// is a function of options returning (context) => cleanup; G2 calls the cleanup on re-render.
register('interaction.showcaseOutline', () => (context: any) => {
  const { container } = context;
  const plot = container.querySelector(`.${PLOT_CLASS_NAME}`);
  const elements = new Set(plot.querySelectorAll(`.${ELEMENT_CLASS_NAME}`));
  const over = (e: any) => {
    if (!elements.has(e.target)) return;
    e.target.style.stroke = '#f4bb51';
    e.target.style.lineWidth = 3;
  };
  const out = (e: any) => {
    if (!elements.has(e.target)) return;
    e.target.style.stroke = null;
  };
  plot.addEventListener('pointerover', over);
  plot.addEventListener('pointerout', out);
  return () => {
    plot.removeEventListener('pointerover', over);
    plot.removeEventListener('pointerout', out);
  };
});

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('seattle-weather.csv')).filter((d) => d.date.getUTCFullYear() === 2015);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'interval',
      data,
      encode: { x: (d: any) => d.date.getUTCMonth() + 1, color: 'weather' },
      // groupX counts the days of each weather type in each month; dodgeX sets them side by side.
      transform: [{ type: 'groupX', y: 'count' }, { type: 'dodgeX' }],
      axis: { x: { title: 'month of 2015' }, y: { title: 'days' } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      interaction: { tooltip: false, showcaseOutline: true },
    });
    await chart.render();

    if (stage.preview) {
      const pointer = ghost(stage);
      pointer.move(0.1, 0.75);
      const walk = (): Promise<void> => pointer.glide([[0.9, 0.75], [0.1, 0.75]], 8000);
      void walk();
      stage.every(8100, walk);
    }
  });

export default mount;
