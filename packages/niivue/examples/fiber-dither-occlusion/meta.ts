// niivue example: Fiber Shading
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fiber Shading',
  summary:
    'fiberDither varies the colour a little from streamline to streamline, and fiberOcclusion darkens tubes to fake ambient occlusion so bundles read as solid shapes.',
  section: 'Tractography',
  tags: ['fiberDither', 'fiberOcclusion', 'fiberRadius'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
