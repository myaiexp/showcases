// textmode-js example: Scanlines and vignette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scanlines and vignette',
  summary:
    'Two filters are queued one after the other: scanlines draw crawling horizontal lines over the scene, then vignette darkens the corners. Sliders tune the line count and strength and the vignette\'s amount and softness.',
  section: 'Filters',
  tags: ['filter', 'scanlines', 'vignette', 'count', 'intensity', 'softness'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
