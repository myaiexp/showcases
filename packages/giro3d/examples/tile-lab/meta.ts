// giro3d example: Tile lab
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tile lab',
  summary: 'Watch the quad-tree at work: tiles split into finer ones as the camera dives in, coloured by level, with live counts from Map.traverseTiles.',
  section: 'Highlights',
  tags: ['Map.traverseTiles', 'Map.subdivisionThreshold', 'DebugSource', 'showTileOutlines'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/sources/DebugSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
