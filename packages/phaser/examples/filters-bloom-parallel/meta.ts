// phaser example: Filters: Bloom With ParallelFilters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Bloom With ParallelFilters',
  summary:
    'v4 has no Bloom filter. ParallelFilters runs a threshold and a blur on a top path, then blends it back over the original with ADD, which makes bright lights glow.',
  section: 'Filters',
  tags: ['addParallelFilters', 'addThreshold', 'addBlur', 'blend.blendMode', 'blend.amount'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
