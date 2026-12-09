// niivue example: Interpolate Between Slices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interpolate Between Slices',
  summary:
    'Outline a shape on two distant slices and interpolateMaskSlices fills the slices in between, the quick way to segment an organ without drawing every slice.',
  section: 'Drawing',
  tags: ['interpolateMaskSlices', 'findDrawingBoundarySlices', 'drawEllipseMask'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
