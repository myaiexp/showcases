// data.url + data.mimeType: csv and json, from Blob URLs made in memory
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const urls: string[] = [];
  const blobUrl = (text: string, type: string): string => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    urls.push(url);
    return url;
  };
  const csv = (seed: number): string => {
    const a = randInts(6, 20, 90, seed);
    const b = randInts(6, 10, 60, seed + 9);
    return ['a,b', ...a.map((v, i) => v + ',' + b[i])].join('\n');
  };
  const json = (seed: number): string => JSON.stringify({ a: randInts(6, 20, 90, seed), b: randInts(6, 10, 60, seed + 9) });
  stage.onDispose(() => urls.forEach((u) => URL.revokeObjectURL(u)));

  const left = stage.own(
    bb.generate({
      bindto: cells.shift()!,
      title: { text: 'csv' },
      data: { type: line(), url: blobUrl(csv(1), 'text/csv'), mimeType: 'csv' },
      legend: { show: false },
    }),
  );
  const right = stage.own(
    bb.generate({
      bindto: cells.shift()!,
      title: { text: 'json' },
      data: { type: line(), url: blobUrl(json(2), 'application/json'), mimeType: 'json' },
      legend: { show: false },
    }),
  );

  // chart.load takes url and mimeType too.
  stage.every(2600, (i) => {
    // The previous pair was read long ago; free it before making the next.
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    left.load({ url: blobUrl(csv(i + 3), 'text/csv'), mimeType: 'csv' });
    right.load({ url: blobUrl(json(i + 30), 'application/json'), mimeType: 'json' });
  });
  stage.say(stage.preview ? "data.url + data.mimeType: 'csv' | 'json'" : 'Both read a Blob URL made in memory: the left file is CSV, the right one JSON (data.mimeType). chart.load can take a url as well.');
});
