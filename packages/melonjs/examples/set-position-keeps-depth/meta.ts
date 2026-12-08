// melonjs example: setPosition(x, y) keeps depth; pos.set(x, y) zeroes it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'setPosition(x, y) keeps depth; pos.set(x, y) zeroes it',
  summary:
    'Two sprites are moved every frame, one with pos.set and one with setPosition. The read-out shows that only the first wipes its depth, the number that decides its draw order.',
  section: 'Renderables',
  tags: ['Renderable.setPosition', 'pos.set', 'Renderable.depth', 'addChild'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
