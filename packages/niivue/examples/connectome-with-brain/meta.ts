// niivue example: Connectome Over the Cortex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Connectome Over the Cortex',
  summary:
    'loadConnectome replaces the meshes in the scene, so a surface is added afterwards with addMeshesFromUrl. The translucent cortex then frames the nodes and edges inside it.',
  section: 'Connectomes',
  tags: ['loadConnectome', 'addMeshesFromUrl', 'opacity'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
