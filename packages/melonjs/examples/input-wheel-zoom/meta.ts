// melonjs example: Wheel events: zoom the camera on a region
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Wheel events: zoom the camera on a region',
  summary:
    'A wheel handler on app.viewport changes the camera zoom, and returns false so the page does not scroll. Cards zoom on their own with a tween.',
  section: 'Input',
  tags: ['input.registerPointerEvent', 'wheel', 'pointer.deltaY', 'app.viewport.zoom', 'math.clamp'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
