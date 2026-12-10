// giro3d example: Telling Giro3D to redraw
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Telling Giro3D to redraw',
  summary: 'Giro3D draws only when notified: switch notifyChange off, move a layer\'s opacity, and the screen stays put until you call it.',
  section: 'Getting Started',
  tags: ['Instance.notifyChange', 'ColorLayer.opacity'],
  docs: ['repo/src/core/InstanceBase.ts', 'repo/src/core/layer/ColorLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
