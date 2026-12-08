// melonjs example: Container: children move with their group
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Container: children move with their group',
  summary:
    'app.world is the root Container, and a Container of your own is a group. Its children sit in the group\'s coordinates, so moving or fading the group moves every child.',
  section: 'Getting started',
  tags: ['Container', 'app.world', 'addChild', 'alpha', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-getting-started/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
