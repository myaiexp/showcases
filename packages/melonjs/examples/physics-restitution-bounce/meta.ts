// melonjs example: Restitution: how much of its speed a body keeps on impact
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Restitution: how much of its speed a body keeps on impact',
  summary:
    'Three balls are dropped from the same height with restitution 0.2, 0.6 and 0.95 on a static floor. The bodyDef field is portable across adapters, and here it sets the bounce of the built-in solver.',
  section: 'Physics',
  tags: ['bodyDef.restitution', 'bodyDef', 'Ellipse', 'type static', 'type dynamic'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
