// Forecast band: actual demand, then a forecast whose [high, mid, low] range widens with time
import bb, { areaSplineRange, regions, spline } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // 24 months of actuals, then 12 months of forecast, one x per month.
  const months = Array.from({ length: 36 }, (_, i) => `${2024 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}-01`);
  const season = (i: number): number => 100 + i * 2.2 + 18 * Math.sin((i / 12) * Math.PI * 2);
  const actual = months.map((_, i) => (i < 24 ? Math.round(season(i) + ((i * 37) % 11) - 5) : null));

  // A range value is [high, mid, low]; the spread grows by `widen` per month ahead.
  const forecast = (widen: number): ([number, number, number] | null)[] =>
    months.map((_, i) => {
      if (i < 23) return null;
      const mid = Math.round(season(i));
      const spread = (i - 23) * widen;
      return [Math.round(mid + spread), mid, Math.round(mid - spread)];
    });

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...regions(),
      data: {
        x: 'x',
        columns: [
          ['x', ...months],
          ['actual', ...actual],
          ['forecast', ...forecast(2.5)],
        ],
        types: { actual: spline(), forecast: areaSplineRange() },
        colors: { actual: '#e8ecf4', forecast: '#4a7fff' },
        // The forecast's mid line is dashed over its whole length.
        regions: { forecast: [{ start: Date.parse('2025-12-01'), style: { dasharray: '6 4' } }] },
      },
      axis: {
        x: { type: 'timeseries', tick: { format: '%b %y', count: stage.preview ? 4 : 8 } },
        y: { min: 60, padding: { bottom: 0 } },
      },
      regions: [{ axis: 'x', start: '2026-01-01', label: { text: stage.preview ? '' : 'forecast', y: 14 } }],
      point: { show: false },
      legend: { show: !stage.preview },
      line: { connectNull: false },
    }),
  );

  const scenarios = [
    { widen: 2.5, note: 'normal uncertainty' },
    { widen: 6, note: 'wide uncertainty' },
    { widen: 1, note: 'narrow uncertainty' },
  ];
  const pick = (n: number): void => {
    const s = scenarios[n % scenarios.length]!;
    chart.load({ columns: [['forecast', ...forecast(s.widen)]] });
    stage.say(`area-spline-range [high, mid, low]: ${s.note}`);
  };
  pick(0);
  stage.select('Spread', { options: scenarios.map((s, n) => ({ value: n, label: s.note })), value: 0, onChange: pick });
  if (stage.preview) stage.every(2000, (i) => pick(i + 1));
});
