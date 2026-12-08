// melonjs example: A second camera as a minimap, and cullMask to leave layers out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A second camera as a minimap, and cullMask to leave layers out',
  summary:
    'A Stage adds a second Camera2d in a corner that draws the whole level scaled down. Sparks live on visibilityLayer 2 and the minimap\'s cullMask leaves that layer out, so the main view shows them and the minimap does not.',
  section: 'Camera and drawing',
  tags: ['Camera2d', 'Stage.cameras', 'screenX', 'autoResize', 'visibilityLayer', 'cullMask'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
