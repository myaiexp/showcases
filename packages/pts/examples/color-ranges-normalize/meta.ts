// pts example: Color Ranges And Normalize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Ranges And Normalize',
  summary:
    'Bars show each channel of every colour mode against its full range from Color.ranges, with Color.maxValues listed and the current colour scaled to 0..1 by normalize.',
  section: 'Color',
  tags: ['Color.ranges', 'Color.maxValues', 'Color.$normalize', 'Color.normalized'],
  docs: ['repo/docs.md', 'repo/src/Color.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
