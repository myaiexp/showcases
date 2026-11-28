// g2 example: Color relations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Color relations",
  summary:
    'Specific values pinned to colors on top of a palette. scale.relations pairs a value or a test function with a color, and wins over the default domain-to-range mapping.',
  section: "Core Concepts",
  tags: ['color', 'scale', 'relations', 'unknown'],
  docs: [
    'repo/site/docs/manual/core/color.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
