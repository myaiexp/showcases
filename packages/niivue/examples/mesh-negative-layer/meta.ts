// niivue example: Positive and Negative Values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Positive and Negative Values',
  summary:
    'With useNegativeCmap on, negative vertex values use their own colormap (colormapNegative), so increases show warm and decreases cool on the same surface.',
  section: 'Meshes',
  tags: ['useNegativeCmap', 'colormapNegative', 'layers', 'colormap'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
