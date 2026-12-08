// data.keys: pick x and series fields out of an array of records
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sites = ['site-a', 'site-b', 'site-c', 'site-d'];
  const records = (seed: number): { name: string; upload: number; download: number; total: number }[] => {
    const up = randInts(4, 20, 90, seed);
    const down = randInts(4, 20, 90, seed + 9);
    return sites.map((name, i) => ({ name, upload: up[i]!, download: down[i]!, total: up[i]! + down[i]! }));
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        json: records(1),
        // name is the x value; upload and download are the series; total is ignored.
        keys: { x: 'name', value: ['upload', 'download'] },
      },
      axis: { x: { type: 'category' } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ json: records(i + 2), keys: { x: 'name', value: ['upload', 'download'] } }));
  stage.say(stage.preview ? "keys: { x: 'name', value: ['upload', 'download'] }" : "data.keys picks 'name' as the x value and two fields as series; the 'total' field in each record is left out.");
});
