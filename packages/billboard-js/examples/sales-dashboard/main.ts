// Sales dashboard: stacked bars, a margin line on a second y axis, a target line and a region
import bb, { bar, grid, line, regions } from 'billboard.js';
import { MONTHS } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const years = {
      2025: { online: [38, 41, 45, 43, 50, 58, 62, 60, 55, 61, 74, 92], retail: [52, 50, 54, 57, 55, 60, 58, 57, 59, 63, 71, 88], margin: [21, 22, 24, 23, 25, 27, 28, 27, 26, 27, 30, 33] },
      2026: { online: [55, 57, 63, 66, 71, 80, 86, 84, 79, 88, 101, 124], retail: [50, 47, 51, 52, 50, 54, 52, 51, 53, 55, 61, 77], margin: [25, 26, 27, 28, 29, 31, 33, 32, 31, 33, 35, 38] },
    } as const;
    const columns = (y: keyof typeof years): [string, ...number[]][] => [
      ['online', ...years[y].online],
      ['retail', ...years[y].retail],
      ['margin', ...years[y].margin],
    ];

    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        ...grid(),
        ...regions(),
        data: {
          columns: columns(2025),
          types: { online: bar(), retail: bar(), margin: line() },
          // online and retail stack into one bar per month.
          groups: [['online', 'retail']],
          axes: { margin: 'y2' },
          names: { online: 'Online (k€)', retail: 'Retail (k€)', margin: 'Margin %' },
          colors: { online: '#4a7fff', retail: '#2fb38f', margin: '#ffb347' },
          labels: stage.preview ? false : { format: { margin: (v: number) => `${v}%` } },
        },
        bar: { width: { ratio: 0.6 }, radius: { ratio: 0.15 } },
        axis: {
          // A card is too narrow for twelve names: one letter each, never wrapped.
          x: {
            type: 'category',
            categories: MONTHS.map((m) => (stage.preview ? m[0]! : m)),
            tick: { multiline: false },
          },
          y: { label: stage.preview ? undefined : { text: 'k€', position: 'outer-middle' }, tick: { stepSize: 50 } },
          y2: {
            show: true,
            min: 15,
            max: 40,
            label: stage.preview ? undefined : { text: 'margin', position: 'outer-middle' },
            tick: { stepSize: 5, format: (v: number) => `${v}%` },
          },
        },
        grid: { y: { lines: [{ value: 150, text: 'target 150k', position: 'start' }] } },
        // Q4 shaded on the x axis, with its own label.
        regions: [{ axis: 'x', start: 8.5, end: 11.5, label: { text: 'Q4', y: 12 } }],
        point: { r: 3 },
        legend: { show: !stage.preview },
      }),
    );

    let year: keyof typeof years = 2025;
    const show = (y: keyof typeof years): void => {
      year = y;
      chart.load({ columns: columns(y) });
      stage.say(`${y}: stacked bars on y, margin line on y2`);
    };
    show(2025);
    stage.select('Year', {
      options: [
        { value: 2025 as const, label: '2025' },
        { value: 2026 as const, label: '2026' },
      ],
      value: year,
      onChange: show,
    });
    if (stage.preview) stage.every(2200, () => show(year === 2025 ? 2026 : 2025));
  },
  { height: 400 },
);
