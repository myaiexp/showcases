// giro3d example: Orthographic camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Orthographic camera',
  summary: 'An Instance given an OrthographicCamera shows the valley in parallel projection; zoom changes the frustum, not the distance.',
  section: 'Camera and Controls',
  tags: ['OrthographicCamera', 'InstanceOptions.camera', 'MapControls', 'zoom'],
  docs: ['repo/src/core/Instance.ts', 'repo/src/core/InstanceBase.ts', 'repo/src/renderer/View.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
