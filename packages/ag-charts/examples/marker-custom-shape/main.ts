// Custom Marker Shape: a function that draws the marker on a path
import { AgCharts, type AgMarkerShapeFn } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const rad = (degree: number) => (degree / 180) * Math.PI;

/** A heart from two arcs and two straight lines, drawn with the canvas-like path API. */
const heart: AgMarkerShapeFn = ({ x, y, path, size }) => {
  const r = size / 4;
  const yCoord = y + r / 2;
  path.clear();
  path.arc(x - r, yCoord - r, r, rad(130), rad(330));
  path.arc(x + r, yCoord - r, r, rad(220), rad(50));
  path.lineTo(x, yCoord + r);
  path.closePath();
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The marker shape is a function that receives x, y, size and a path.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { month: 'Jan', likes: 120 },
        { month: 'Feb', likes: 180 },
        { month: 'Mar', likes: 150 },
        { month: 'Apr', likes: 260 },
        { month: 'May', likes: 310 },
        { month: 'Jun', likes: 280 },
      ],
      series: [
        {
          type: 'line',
          xKey: 'month',
          yKey: 'likes',
          yName: 'Likes',
          stroke: '#ff7a9c',
          marker: { shape: heart, size: 28, fill: '#ff4d7d', stroke: '#ffd1dc' },
        },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 6) + 0.5) / 6, 0.5));
  }
  return stage.dispose;
}
