// niivue example: Load a Drawing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load a Drawing',
  summary:
    'loadDrawing takes an NVImage on the same grid as the scan and shows it as the drawing. This one is a copy of the scan (cloneVolume) turned into a binary mask by a brightness threshold.',
  section: 'Drawing',
  tags: ['loadDrawing', 'cloneVolume', 'NVImage'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvimage/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
