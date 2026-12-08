// Chart title: two-line heading with a position selector
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

type Pos = 'left' | 'center' | 'right';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['sales', ...randInts(6, 20, 90, 1)]], type: bar() },
      title: { text: 'Sales\nper month', position: 'center', padding: { top: 6, bottom: 6 } },
      legend: { show: false },
    }),
  );
  const set = (p: Pos): void => {
    chart.config('title.position', p, true);
    stage.say(`title.position: '${p}'`);
  };
  const all: Pos[] = ['left', 'center', 'right'];
  stage.select<Pos>('position', { options: all.map((p) => ({ value: p, label: p })), value: 'center', onChange: set });
  if (stage.preview) stage.every(2000, (i) => set(all[i % 3]!));
  else stage.say("title.text with '\\n' for a second line");
});
