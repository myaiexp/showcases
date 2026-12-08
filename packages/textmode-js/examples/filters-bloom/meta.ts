// textmode-js example: Bloom glow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bloom glow',
  summary:
    'Bright glyphs in a moving scene spread a halo through the bloom filter. Sliders tune the brightness threshold above which pixels glow, the glow intensity and its radius in pixels.',
  section: 'Filters',
  tags: ['filter', 'bloom', 'threshold', 'intensity', 'radius'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
