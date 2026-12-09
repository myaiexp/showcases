// niivue example: The Legacy Connectome Format
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The Legacy Connectome Format',
  summary:
    'The older JSON layout keeps nodes as parallel arrays (names, X, Y, Z, Color, Size) and edges as one flat N-by-N matrix. loadConnectome accepts both layouts.',
  section: 'Connectomes',
  tags: ['loadConnectome', 'LegacyConnectome', 'nodes', 'edges'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
