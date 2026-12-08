// melonjs example: worldToLocal: pin a screen label to a world point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'worldToLocal: pin a screen label to a world point',
  summary:
    'A marker walks through a scrolling, zoomed world. worldToLocal turns its world position into screen coordinates every frame, and a floating label is placed there, which is what a name tag or damage number needs.',
  section: 'Camera and drawing',
  tags: ['viewport.worldToLocal', 'viewport.localToWorld', 'Renderable.floating', 'Vector2d'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
