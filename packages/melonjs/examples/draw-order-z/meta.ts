// melonjs example: Draw order: addChild(child, z) and why depth alone does nothing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Draw order: addChild(child, z) and why depth alone does nothing',
  summary:
    'Three overlapping blocks are stacked by the z passed to addChild. Writing depth after the fact reorders nothing until you call sort(), and moveToTop moves one block to the front.',
  section: 'Getting started',
  tags: ['Sprite', 'app.world.addChild', 'depth', 'Container.sort', 'Container.moveToTop', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-getting-started/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
