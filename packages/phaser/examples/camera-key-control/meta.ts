// phaser example: Camera Key Controls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera Key Controls',
  summary:
    'SmoothedKeyControl moves and zooms a camera with accelerating, drag-damped keys. In a card the same camera is steered by an automatic pan loop.',
  section: 'Cameras',
  tags: ['Cameras.Controls.SmoothedKeyControl', 'createCursorKeys', 'addKey', 'zoomIn', 'zoomOut'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
