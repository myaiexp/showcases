// g2 example: binX in a transposed coordinate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "binX in a transposed coordinate",
  summary:
    'A histogram lying on its side, binning the y channel. binX only bins x, so the coordinate is transposed to read the bins vertically.',
  section: "Transform",
  tags: ['binX', 'transpose', 'thresholds', 'coordinate'],
  docs: [
    'repo/site/docs/manual/core/transform/binX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
