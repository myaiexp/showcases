// niivue example: Connectome Colormaps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Connectome Colormaps',
  summary:
    'Nodes and edges each have a colormap (nodeColormap, edgeColormap) and a negative one for values below zero, so a signed connectivity map shows increases and decreases in different colours.',
  section: 'Connectomes',
  tags: ['nodeColormap', 'edgeColormap', 'nodeColormapNegative', 'edgeColormapNegative'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
