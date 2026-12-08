// Selection: click a point to select it; callbacks log each change
import bb, { line, selection } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          columns: [['sales', ...walk(10, 50, 12, 2)]],
          type: line(),
          selection: { enabled: selection() },
          onselected: (d) => stage.log(`selected   ${d.id}[${d.index}] = ${d.value}`),
          onunselected: (d) => stage.log(`unselected ${d.id}[${d.index}]`),
        },
        point: { r: 4, select: { r: 8 } },
        legend: { show: false },
      }),
    );
    const picked = (): { id: string; index: number }[] => chart.selected() as unknown as { id: string; index: number }[];
    stage.every(1000, (i) => {
      const idx = i % 10;
      if (i % 3 === 2) chart.unselect(['sales'], [(idx + 8) % 10]);
      else chart.select(['sales'], [idx]);
    });
    stage.button('selected()', { onClick: () => stage.log(`selected: ${picked().map((d) => d.index).join(', ') || 'none'}`) });
    stage.say('data.selection.enabled with onselected / onunselected');
  },
  { hint: 'Click points to select and unselect them' },
);
