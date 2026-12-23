// aframe example: Guide: the box at the origin, then rotated, scaled and placed in front
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Guide: the box at the origin, then rotated, scaled and placed in front',
  summary:
    'Step through the guide\'s box. At the origin it sits below the default camera, out of view. Rotated and doubled in size, its top corner shows at the bottom edge, and position="0 2 -5" moves it five metres in front and two up, into full view.',
  section: 'Guides',
  tags: ['a-box', 'position', 'rotation', 'scale', 'default camera'],
  docs: ['repo/docs/guides/building-a-basic-scene.md'],
  provenance: 'pure',
  added: '2026-11-15',
});
