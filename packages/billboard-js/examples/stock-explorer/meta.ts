// billboard-js example: Stock Explorer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stock Explorer',
  summary:
    'Four months of candlesticks with a subchart drawn as bars, which for candlestick data shows the volume; dragging its brush picks the window the main chart shows.',
  section: 'Highlights',
  tags: ['candlestick', 'candlestick.color.down', 'subchart', 'subchart.type', 'subchart.init.range', 'subchart.onbrush', 'timeseries'],
  docs: [
    'repo/src/config/Options/shape/candlestick.ts',
    'repo/src/config/Options/data/data.ts',
    'repo/src/config/Options/interaction/subchart.ts',
    'repo/src/Chart/api/subchart.ts',
    'repo/src/config/Options/axis/x.ts',
    'repo/MODULE_IMPORTS.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
