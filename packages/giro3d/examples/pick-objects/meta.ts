// giro3d example: Pick objects
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pick objects',
  summary: 'Instance.pickObjectsAt lists everything under a screen position, nearest first: here the terrain, a cube and a sphere.',
  section: 'Analysis',
  tags: ['Instance.pickObjectsAt', 'PickResult', 'PickObjectsAtOptions', 'sortByDistance'],
  docs: ['repo/src/core/Instance.ts', 'repo/src/core/picking/PickResult.ts', 'repo/src/core/picking/PickOptions.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
