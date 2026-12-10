// giro3d example: Maximum subdivision level
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Maximum subdivision level',
  summary: 'maxSubdivisionLevel caps how deep tiles may split; outlines show a coarser map at each lower cap.',
  section: 'Map Overlays',
  tags: ['MapOptions.maxSubdivisionLevel', 'Instance.remove'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/InstanceBase.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
