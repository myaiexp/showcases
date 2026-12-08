// melonjs example: Camera follow: damping, axis, offset and bounds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera follow: damping, axis, offset and bounds',
  summary:
    'The default camera follows a hero across a wide level. The sliders change follow\'s damping and the camera offset that frames the hero off centre, and the toggle limits the bounds to the screen to show a camera that never moves.',
  section: 'Camera and drawing',
  tags: ['app.viewport.follow', 'setBounds', 'viewport.offset', 'AXIS', 'viewport.damping'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
