// giro3d example: Dolly zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dolly zoom',
  summary: 'The perspective camera\'s field of view and distance change together so the valley keeps its framing while the perspective squeezes and stretches.',
  section: 'Camera and Controls',
  tags: ['PerspectiveCamera.fov', 'View.camera', 'notifyChange'],
  docs: ['repo/src/renderer/View.ts', 'repo/src/core/Instance.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
