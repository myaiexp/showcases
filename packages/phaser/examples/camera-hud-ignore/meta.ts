// phaser example: HUD Camera With ignore
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'HUD Camera With ignore',
  summary:
    'The main camera zooms and rotates over the world while a second, untouched camera draws the score text. Each camera ignores the other cameras objects, so the HUD stays still and upright.',
  section: 'Cameras',
  tags: ['cameras.add', 'ignore', 'zoomTo', 'rotateTo'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
