// billboard-js example: Candlestick: Volume in the Tooltip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Candlestick: Volume in the Tooltip',
  summary:
    'A fifth value after [open, high, low, close] is the volume. It does not move the candle but shows in the tooltip.',
  section: 'Candlestick',
  tags: ['candlestick()', 'volume', 'chart.tooltip.show'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/config/Options/shape/candlestick.ts',
    'repo/src/Chart/api/tooltip.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
