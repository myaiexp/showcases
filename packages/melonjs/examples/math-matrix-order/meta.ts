// melonjs example: Matrix2d: the call made last reaches the vertex first
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matrix2d: the call made last reaches the vertex first',
  summary:
    'The same translate, rotate and scale calls are chained in two orders on a Matrix2d, and each matrix transforms the four corners of a square. The outlines differ, because the calls post-multiply.',
  section: 'Math',
  tags: ['Matrix2d.identity', 'Matrix2d.translate', 'Matrix2d.rotate', 'Matrix2d.scale', 'Matrix2d.apply', 'Vector2d'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
