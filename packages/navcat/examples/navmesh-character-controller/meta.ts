// navcat example: Navmesh character controller
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Navmesh character controller',
  summary:
    'A capsule steered with the keyboard and kept on the navmesh by moveAlongSurface: each frame it asks for a step and takes the position the mesh allows, sliding off walls and following the ramp up. Cards steer it by script.',
  section: 'Querying',
  tags: ['moveAlongSurface', 'findNearestPoly'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
