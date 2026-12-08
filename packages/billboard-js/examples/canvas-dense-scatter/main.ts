// Canvas renderer: 40,000 scatter points drawn into one <canvas>, zoomable with the wheel
import bb, { canvas, scatter, zoom } from 'billboard.js/canvas';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    // Three gaussian clouds; a card draws a quarter as many.
    const n = stage.preview ? 10_000 : 40_000;
    const rand = seeded(3);
    const gauss = (): number => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    const cloud = (cx: number, cy: number, s: number): [number[], number[]] => {
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < n / 3; i++) {
        xs.push(+(cx + gauss() * s).toFixed(2));
        ys.push(+(cy + gauss() * s * 0.7).toFixed(2));
      }
      return [xs, ys];
    };
    const [ax, ay] = cloud(30, 40, 9);
    const [bx, by] = cloud(62, 64, 7);
    const [cx, cy] = cloud(70, 28, 5);

    const t0 = performance.now();
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        // canvas() switches this chart's primitives from SVG nodes to one canvas.
        render: { mode: canvas() },
        data: {
          xs: { alpha: 'alpha_x', beta: 'beta_x', gamma: 'gamma_x' },
          columns: [
            ['alpha_x', ...ax],
            ['alpha', ...ay],
            ['beta_x', ...bx],
            ['beta', ...by],
            ['gamma_x', ...cx],
            ['gamma', ...cy],
          ],
          type: scatter(),
        },
        point: { r: 1.6, opacity: 0.45 },
        axis: { x: { tick: { fit: false, count: 6, format: (x: Date) => Math.round(+x) /* indexed x: a number, typed as Date */ } } },
        zoom: { enabled: zoom(), rescale: true },
        legend: { show: !stage.preview },
        tooltip: { show: false },
        transition: { duration: 0 },
      }),
    );
    stage.say(`${n.toLocaleString('en')} points on canvas in ${Math.round(performance.now() - t0)} ms`);

    // Cards zoom in and out through the API; the full view zooms with the mouse wheel.
    if (stage.preview) {
      const windows: [number, number][] = [
        [50, 85],
        [0, 100],
        [15, 45],
        [0, 100],
      ];
      stage.every(1800, (i) => chart.zoom(windows[i % windows.length]!));
    }
  },
  { frame: true, hint: 'Scroll over the plot to zoom; the y axis rescales to what is in view' },
);
