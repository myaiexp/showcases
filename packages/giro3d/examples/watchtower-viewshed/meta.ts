// giro3d example: Watchtower viewshed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Watchtower viewshed',
  summary: 'A lookout on a stone tower scans the valley: a frustum Viewshed paints what its watchers can see in green and what ridges hide in red.',
  section: 'Highlights',
  tags: ['Viewshed', 'ViewshedMode.Frustum', 'origin', 'direction', 'maxDistance', 'Map'],
  docs: ['repo/src/interactions/Viewshed.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
