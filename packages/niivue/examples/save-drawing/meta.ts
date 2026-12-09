// niivue example: Save a Drawing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Save a Drawing',
  summary:
    'saveImage with isSaveDrawing writes the drawing layer (not the scan) as a NIfTI file the browser downloads; it needs a drawing to exist first.',
  section: 'Drawing',
  tags: ['saveImage', 'isSaveDrawing', 'drawEllipseMask'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
