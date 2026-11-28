// g2 example: Kagi chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kagi chart',
  summary:
    'A seeded price walk reduced to Kagi segments by a reversal threshold: link marks draw the vertical moves and the horizontal shoulders, thick when price breaks the previous high (yang) and thin when it breaks the low (yin).',
  section: 'Chart Gallery',
  tags: ['link', 'encode.x1', 'encode.y1', 'style.lineWidth', 'scale.color.domain'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/kagi.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
