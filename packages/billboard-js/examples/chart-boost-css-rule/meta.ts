// billboard-js example: Boost: CSS Rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Boost: CSS Rules',
  summary:
    'boost.useCssRule writes colours as shared CSS rules instead of inline styles on every shape, which lightens big charts; here 3,000 bars are drawn that way.',
  section: 'Chart Options',
  tags: ['boost.useCssRule', 'data.type'],
  docs: [
    'repo/src/config/Options/common/boost.ts',
    'repo/PERFORMANCE.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
