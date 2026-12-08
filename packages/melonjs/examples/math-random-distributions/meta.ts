// melonjs example: math.random, randomFloat and weightedRandom: where the numbers land
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'math.random, randomFloat and weightedRandom: where the numbers land',
  summary:
    'A thousand draws from math.random(0, 10) spread evenly, while weightedRandom(0, 10) piles up near the low end. Both give integers with the upper bound excluded, so 10 never appears.',
  section: 'Math',
  tags: ['math.random', 'math.weightedRandom', 'math.randomFloat', 'math.round', 'math.clamp'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
