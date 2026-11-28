// g2 example: Rough fill styles per category
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rough fill styles per category',
  summary:
    'The rough plugin with colorAttribute set to fillStyle, so the colour scale range lists rough.js fill patterns (hachure, cross-hatch, dots, zigzag-line...) instead of colours: one pattern per bar.',
  section: 'Plugin',
  tags: ['plugins', 'colorAttribute', 'fillStyle', 'scale.color.range'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/plugin/rough.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
