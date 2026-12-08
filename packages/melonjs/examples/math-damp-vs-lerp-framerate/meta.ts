// melonjs example: damp is frame-rate independent; a per-frame lerp is not
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'damp is frame-rate independent; a per-frame lerp is not',
  summary:
    'Four dots chase the same moving target, simulated at 30 and 120 updates a second. The two lerp(0.1) dots disagree because the same fraction is applied per frame, while the two damp dots land together.',
  section: 'Math',
  tags: ['Vector2d.lerp', 'Vector2d.damp', 'math.damp', 'math.lerp', 'Renderable.update'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
