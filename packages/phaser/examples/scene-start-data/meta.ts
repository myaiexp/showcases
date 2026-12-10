// phaser example: Passing data between scenes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Passing data between scenes',
  summary:
    'Scene.start(key, data) hands an object to the next scene\'s init and create. A level scene counts coins, passes its score to a summary scene, and the summary starts the next level with the running total.',
  section: 'Scenes',
  tags: ['scene.start', 'init(data)', 'create(data)', 'sys.getData'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
