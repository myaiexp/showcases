// giro3d example: Delayed images and loading progress
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Delayed images and loading progress',
  summary: 'DebugSource delays make images arrive late, while Instance.loading, progress and Layer.loading report it.',
  section: 'Image Sources',
  tags: ['DebugSource.delay', 'Instance.loading', 'Instance.progress', 'Layer.loading'],
  docs: ['repo/src/sources/DebugSource.ts', 'repo/src/core/Instance.ts', 'repo/src/core/Progress.ts', 'repo/src/core/layer/Layer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
