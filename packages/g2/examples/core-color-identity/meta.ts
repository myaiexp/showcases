// g2 example: Identity color scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Identity color scale",
  summary:
    'Bars colored by a field that already holds color names. An identity scale on color uses those values directly, so no legend is built.',
  section: "Core Concepts",
  tags: ['color', 'scale', 'identity', 'encode'],
  docs: [
    'repo/site/docs/manual/core/color.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
