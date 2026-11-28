// g2 example: style.fill against encode.color
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "style.fill against encode.color",
  summary:
    'Two layers over the same bars: one colored through encode, the other with a style fill. A color in style beats the encoded one and makes no legend entry.',
  section: "Core Concepts",
  tags: ['color', 'style', 'fill', 'encode', 'legend'],
  docs: [
    'repo/site/docs/manual/core/color.en.md',
    'repo/site/docs/manual/core/style.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
