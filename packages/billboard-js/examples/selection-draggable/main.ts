// Draggable selection: drag a box across the points
import bb, { scatter, selection } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const rand = seeded(9);
    const xs = Array.from({ length: 40 }, () => Math.round(rand() * 100));
    const ys = Array.from({ length: 40 }, () => Math.round(rand() * 100));
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          x: 'x',
          columns: [['x', ...xs], ['y', ...ys]],
          type: scatter(),
          selection: { enabled: selection(), draggable: true },
          onselected: () => stage.info(`${(chart.selected() as unknown as unknown[]).length} points selected`),
          onunselected: () => stage.info(`${(chart.selected() as unknown as unknown[]).length} points selected`),
        },
        point: { r: 5, select: { r: 8 } },
        axis: { x: { tick: { fit: false } } },
        legend: { show: false },
      }),
    );
    // A card cannot drag, so it selects a block of points through the API.
    stage.every(1500, (i) => {
      chart.unselect();
      chart.select(['y'], xs.map((x, k) => ((x + i * 20) % 100 < 30 ? k : -1)).filter((k) => k >= 0));
    });
    stage.say('data.selection.draggable: true');
  },
  { hint: 'Drag a rectangle over the points to select them' },
);
