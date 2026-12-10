// giro3d example: Instance events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Instance events',
  summary: 'update-start and after-render events count the frames Giro3D really draws: they run while the camera moves and stop at rest.',
  section: 'Getting Started',
  tags: ['InstanceEvents', 'update-start', 'after-render'],
  docs: ['repo/src/core/InstanceBase.ts', 'repo/src/core/Instance.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
