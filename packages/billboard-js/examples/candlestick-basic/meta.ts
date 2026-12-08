// billboard-js example: Candlestick: [open, high, low, close]
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Candlestick: [open, high, low, close]',
  summary:
    'A candlestick series takes [open, high, low, close] per point. Bodies are coloured up or down, the wick spans the high to the low.',
  section: 'Candlestick',
  tags: ['candlestick()', 'data.columns'],
  docs: [
    'repo/src/config/Options/shape/candlestick.ts',
    'repo/src/config/Options/data/data.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
