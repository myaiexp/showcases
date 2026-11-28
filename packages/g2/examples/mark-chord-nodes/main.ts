// Chord mark layout
import { Chart } from '@antv/g2';
import { slider } from '../../shared/controls.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const names = ['A', 'B', 'C', 'D', 'E'];
      const links = names.flatMap((source, i) => names.filter((t) => t !== source).map((target, j) => ({ source, target, value: 20 + ((i * 7 + j * 13) % 60) })));
      const draw = (nodeWidthRatio: number, nodePaddingRatio: number) => {
        chart.options({
          type: 'chord',
          data: { value: { links } },
          layout: { nodeWidthRatio, nodePaddingRatio },
          style: { labelFill: '#e8e8e8', linkFillOpacity: 0.55 },
        });
        return chart.render();
      };
      let w = 0.05;
      let p = 0.1;
      if (stage.bar) {
        slider(stage.bar, 'nodeWidthRatio', [0.01, 0.2, 0.01], w, (v) => void draw((w = v), p));
        slider(stage.bar, 'nodePaddingRatio', [0, 0.3, 0.01], p, (v) => void draw(w, (p = v)));
      }
      await draw(w, p);
    },
  );

export default mount;
