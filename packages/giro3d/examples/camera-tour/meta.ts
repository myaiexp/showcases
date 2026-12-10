// giro3d example: Camera tour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera tour',
  summary: 'The camera flies a closed CatmullRomCurve3 over the valley, always looking ahead and down; switch the tour off to take over.',
  section: 'Camera and Controls',
  tags: ['View.camera', 'CatmullRomCurve3', 'MapControls', 'stage.tick'],
  docs: ['repo/src/renderer/View.ts', 'repo/src/core/Instance.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
