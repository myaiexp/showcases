// Conversion funnel: five checkout steps as a curved funnel with a neck, labelled with drop-off
import bb, { funnel } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const steps = ['Visits', 'Product views', 'Add to cart', 'Checkout', 'Purchase'];
  const counts = [12000, 7400, 3100, 1900, 1240];
  const columns = (): [string, number][] => steps.map((s, i) => [s, counts[i]!]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: columns(),
        type: funnel(),
        order: null,
        // Each step's label is its count and its share of the step above.
        labels: {
          format: (v: number, id: string) => {
            const i = steps.indexOf(id);
            return i === 0 ? `${id} ${v.toLocaleString('en')}` : `${id} ${Math.round((v / counts[i - 1]!) * 100)}%`;
          },
        },
      },
      funnel: { neck: { width: { ratio: 0.25 }, height: { ratio: 0.25 } }, spline: true },
      color: { pattern: ['#4a7fff', '#3f93f0', '#2fb3c6', '#2fb38f', '#7bc65a'] },
      legend: { show: false },
    }),
  );

  // A new day of traffic every couple of seconds.
  const rand = seeded(9);
  stage.every(2200, () => {
    counts[0] = Math.round(9000 + rand() * 6000);
    for (let i = 1; i < counts.length; i++) counts[i] = Math.round(counts[i - 1]! * (0.35 + rand() * 0.45));
    chart.load({ columns: columns() });
  });
  stage.say('funnel with neck.ratio and spline edges; labels show step conversion');
});
