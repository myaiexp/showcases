// phaser example: Camera Deadzone
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera Deadzone',
  summary:
    'setDeadzone leaves the camera still while the target moves inside a rectangle. The rectangle is drawn on screen, and the camera only scrolls once the target pushes past its edges.',
  section: 'Cameras',
  tags: ['setDeadzone', 'deadzone', 'startFollow'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
