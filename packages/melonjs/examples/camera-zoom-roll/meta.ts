// melonjs example: Camera zoom and roll
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera zoom and roll',
  summary:
    'zoom above 1 magnifies and below 1 pulls back; roll tilts the whole view by an absolute angle in radians. The camera conversions count both, so picking under a rolled, zoomed view needs nothing extra.',
  section: 'Camera and drawing',
  tags: ['viewport.zoom', 'viewport.roll', 'viewport.reset'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
