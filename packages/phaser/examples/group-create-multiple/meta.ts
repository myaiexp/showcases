// phaser example: Group: createMultiple and Batch Operations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group: createMultiple and Batch Operations',
  summary:
    'group.createMultiple lays out 40 images with gridAlign and a stepped rotation. A timer then applies batch calls to the whole group: setAlpha with a step, incXY, angle with a step and setTint.',
  section: 'Groups and Containers',
  tags: ['createMultiple', 'gridAlign', 'setRotation', 'angle', 'incXY', 'setTint', 'setAlpha'],
  docs: ['repo/skills/groups-and-containers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
