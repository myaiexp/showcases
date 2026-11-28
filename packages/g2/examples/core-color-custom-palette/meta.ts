// g2 example: A registered custom palette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A registered custom palette",
  summary:
    'Bars in a palette you register under your own name. register(\'palette.name\', fn) adds it to G2, and scale.palette then refers to it by the short name.',
  section: "Core Concepts",
  tags: ['color', 'register', 'palette', 'scale'],
  docs: [
    'repo/site/docs/manual/core/color.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
