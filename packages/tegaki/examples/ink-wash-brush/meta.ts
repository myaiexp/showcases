// tegaki example: Ink-Wash Brush
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ink-Wash Brush',
  summary:
    '書道 written with a calligraphy brush made in one paint plugin: next paints each stroke once wide and faint as a wash, then seven times as bristles that offsetPath splits across the ink’s own width, each with its own dryness from the stroke’s seeded random; a taper listed first thins the ends.',
  section: 'Highlights',
  tags: ['paint', 'next', 'offsetPath', 'StrokePath.map', 'random', 'taperPlugin', 'tegaki/fonts/klee-one'],
  docs: ['repo/packages/website/src/content/docs/api/renderer.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
