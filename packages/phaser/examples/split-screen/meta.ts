// phaser example: Split Screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Split Screen',
  summary:
    'Two cars race a figure-eight on a 2400×1600 world. The main camera and a second one split the screen, each following one car inside the world bounds, and a third, zoomed-out camera is the minimap.',
  section: 'Highlights',
  tags: ['cameras.add', 'setViewport', 'startFollow', 'setBounds', 'setZoom', 'centerOn', 'strokePoints'],
  docs: ['repo/skills/cameras/SKILL.md', 'repo/skills/graphics-and-shapes/SKILL.md', 'repo/skills/geometry-and-math/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
