// Legend position, layout and item markers: one categorical legend moved round the chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const positions = ['top', 'right', 'bottom', 'left'] as const;
const markers = ['circle', 'square', 'diamond', 'triangle', 'hexagon'] as const;
type Position = (typeof positions)[number];
type Marker = (typeof markers)[number];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('indices.csv');
    let position: Position = 'top';
    let marker: Marker = 'circle';

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = () => {
      chart.options({
        type: 'line',
        data,
        encode: { x: 'Date', y: 'Close', color: 'Symbol' },
        scale: { y: { type: 'log' } },
        axis: { x: { title: false }, y: { title: false } },
        legend: {
          color: {
            position,
            // layout is a flexbox: justifyContent aligns items along the legend, alignItems across it.
            layout: { justifyContent: 'center', alignItems: 'center' },
            itemMarker: marker,
            itemMarkerSize: 10,
            itemLabelFill: '#e4e4e7',
            title: 'symbol',
            titleFill: '#a1a1aa',
          },
        },
      });
      return chart.render();
    };
    await draw();

    if (stage.bar) {
      select(stage.bar, 'position', positions, position, (v) => {
        position = v;
        void draw();
      });
      select(stage.bar, 'itemMarker', markers, marker, (v) => {
        marker = v;
        void draw();
      });
    }
    if (stage.preview) {
      stage.every(1600, (i) => {
        position = positions[i % positions.length]!;
        marker = markers[i % markers.length]!;
        return draw();
      });
    }
  });

export default mount;
