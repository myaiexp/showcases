// g2 example: select: label each series' peak
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "select: label each series' peak",
  summary:
    'Index lines with a text mark at each one\'s highest point. The select transform keeps one row per series: the one whose y is largest.',
  section: "Transform",
  tags: ['select', 'channel', 'selector', 'groupBy', 'text'],
  docs: [
    'repo/site/docs/manual/core/transform/select.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
