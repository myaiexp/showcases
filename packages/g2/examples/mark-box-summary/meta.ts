// g2 example: Box mark from summary values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Box mark from summary values',
  summary:
    'The box mark takes five numbers per row (min, Q1, median, Q3, max) in the y channel, so you supply the statistics yourself; boxplot, by contrast, computes them.',
  section: 'Mark',
  tags: ['box', 'encode.y', 'scale.x.paddingInner', 'style.stroke'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/box.en.md',
    'repo/site/docs/manual/core/mark/boxplot.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
