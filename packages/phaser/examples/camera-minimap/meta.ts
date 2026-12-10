// phaser example: Second Camera as a Minimap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Second Camera as a Minimap',
  summary:
    'cameras.add makes a second camera with a small viewport, a low zoom and its own background colour. Both cameras look at one world, and the main camera follows the hero while the minimap shows everything.',
  section: 'Cameras',
  tags: ['cameras.add', 'setZoom', 'setBackgroundColor', 'setViewport', 'startFollow'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
