// A line with the full set of stroke styles: color, width, dash and a shadow
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [3, 4, 3.5, 5, 4.9, 6, 7, 9, 13].map((value, i) => ({ year: String(1991 + i), value }));
      const draw = (width: number, dash: number, gap: number, blur: number) => {
        chart.options({
          type: 'line',
          data,
          encode: { x: 'year', y: 'value' },
          scale: { x: { range: [0, 1] }, y: { domainMin: 0, nice: true } },
          style: {
            stroke: 'skyblue', strokeOpacity: 0.9, lineWidth: width, lineDash: dash > 0 ? [dash, gap] : [0, 0],
            shadowColor: '#9bd', shadowBlur: blur, shadowOffsetX: 6, shadowOffsetY: 6,
          },
        });
        return chart.render();
      };
      let st = { w: 4, d: 8, g: 8, b: 10 };
      if (stage.bar) {
        slider(stage.bar, 'lineWidth', [1, 12, 1], st.w, (v) => void draw((st.w = v), st.d, st.g, st.b));
        slider(stage.bar, 'dash', [0, 24, 2], st.d, (v) => void draw(st.w, (st.d = v), st.g, st.b));
        slider(stage.bar, 'gap', [2, 24, 2], st.g, (v) => void draw(st.w, st.d, (st.g = v), st.b));
        slider(stage.bar, 'shadowBlur', [0, 30, 2], st.b, (v) => void draw(st.w, st.d, st.g, (st.b = v)));
      }
      await draw(st.w, st.d, st.g, st.b);
    },
  );

export default mount;
