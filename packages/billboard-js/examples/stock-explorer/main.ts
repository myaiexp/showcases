// Stock explorer: candlesticks over a volume subchart whose brush picks the visible window
import bb, { bar, candlestick, subchart } from 'billboard.js';
import { days, seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    // 120 trading days of [open, high, low, close, volume], made from a random walk.
    const rand = seeded(11);
    const dates = days(120, '2026-03-02');
    const bars: number[][] = [];
    let close = 180;
    for (let i = 0; i < dates.length; i++) {
      const open = close;
      close = Math.max(60, open + (rand() - 0.48) * 9);
      const high = Math.max(open, close) + rand() * 4;
      const low = Math.min(open, close) - rand() * 4;
      const volume = Math.round(400 + rand() * 900 + Math.abs(close - open) * 120);
      bars.push([open, high, low, close, volume].map((v) => Math.round(v * 100) / 100));
    }

    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          x: 'x',
          columns: [
            ['x', ...dates],
            ['ACME', ...bars],
          ],
          type: candlestick(),
        },
        candlestick: {
          width: { ratio: 0.7 },
          color: { down: '#e0524d' },
        },
        color: { pattern: ['#35b779'] },
        axis: {
          x: { type: 'timeseries', tick: { format: '%b %d', count: stage.preview ? 3 : 6 } },
          y: { tick: { count: stage.preview ? 4 : 8, format: (v: number) => `$${v.toFixed(0)}` } },
        },
        // The overview draws the same data as bars, which for candlesticks means the volume.
        subchart: {
          show: subchart(),
          type: bar(),
          showHandle: !stage.preview,
          size: { height: stage.preview ? 26 : 60 },
          init: { range: [Date.parse(dates[70]!), Date.parse(dates[119]!)] },
          onbrush: (domain: Date[]) => {
            const [a, b] = domain.map((d) => new Date(d).toISOString().slice(5, 10));
            stage.say(`subchart brush: ${a} → ${b}`);
          },
        },
        legend: { show: false },
      }),
    );
    stage.say('Drag the brush in the volume strip to pick the window');

    // A card walks the brush window across the whole range through the subchart API.
    if (stage.preview) {
      stage.every(1400, (i) => {
        const start = (i * 10) % 80;
        chart.subchart([dates[start]!, dates[start + 40]!]);
      });
    }
  },
  { height: 420, hint: 'Drag the brush or its handles in the volume strip; scroll inside it to resize' },
);
