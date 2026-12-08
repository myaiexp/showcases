// zoom.enable: change the zoom type without regenerating the chart
import bb, { areaSpline, zoom } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

type Mode = 'wheel' | 'drag' | 'off';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(80, 50, 8, 5)]], type: areaSpline() },
        zoom: { enabled: zoom() },
        point: { show: false },
        legend: { show: false },
      }),
    );
    const set = (m: Mode): void => {
      chart.zoom.enable((m === 'off' ? false : m) as boolean);
      stage.say(`chart.zoom.enable(${m === 'off' ? 'false' : `'${m}'`})`);
    };
    stage.select<Mode>('zoom', {
      options: [
        { value: 'wheel', label: 'wheel' },
        { value: 'drag', label: 'drag' },
        { value: 'off', label: 'off' },
      ],
      value: 'wheel',
      onChange: set,
    });
    stage.every(1800, (i) => chart.zoom(i % 2 ? [0, 79] : [15, 45]));
    stage.say("chart.zoom.enable('wheel')");
  },
  { hint: 'Pick a zoom type, then try it on the plot' },
);
