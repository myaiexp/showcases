// navcat example: Solo navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Solo navmesh',
  summary:
    'generateSoloNavMesh turns a courtyard\'s triangles into one navmesh tile in a single call; the full view lists the time each stage took, read from intermediates.buildContext.times.',
  section: 'Generation Presets',
  tags: ['generateSoloNavMesh', 'SoloNavMeshOptions', 'intermediates', 'BuildContext', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts', 'repo/src/generate/build-context.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
