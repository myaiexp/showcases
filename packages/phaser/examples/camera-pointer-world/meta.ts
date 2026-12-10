// phaser example: Pointer to World Coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer to World Coordinates',
  summary:
    'A scrolled and zoomed camera shifts where the pointer lands in the world. pointer.worldX and worldY are marked with a ring, and a click drops a marker there while the camera drifts.',
  section: 'Cameras',
  tags: ['pointer.worldX', 'pointer.worldY', 'getWorldPoint', 'setZoom', 'scrollX'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
