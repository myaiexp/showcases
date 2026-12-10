// navcat example: Erode the walkable area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Erode the walkable area",
  summary:
    "Step 3 continued. erodeWalkableArea marks every span within the agent radius of a wall or ledge as not walkable, so the navmesh keeps the agent's body clear of obstacles; the slider sets the radius in voxels.",
  section: 'Generation Pipeline',
  tags: ['erodeWalkableArea', 'walkableRadiusVoxels', 'createCompactHeightfieldSolidHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
