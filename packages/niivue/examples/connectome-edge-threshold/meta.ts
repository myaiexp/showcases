// niivue example: Edge Thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Edge Thresholds',
  summary:
    'Edges weaker than edgeMin are not drawn, and edgeMax is the strength at the end of the colormap. Sliding edgeMin up leaves only the strongest connections.',
  section: 'Connectomes',
  tags: ['edgeMin', 'edgeMax', 'setMeshProperty', 'loadConnectome'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
