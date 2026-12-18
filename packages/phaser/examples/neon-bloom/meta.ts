// phaser example: Neon Bloom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neon Bloom',
  summary:
    'Outlined shapes orbit a glowing star on a dark grid. The camera blooms them with ParallelFilters (threshold, then blur, added back), and a vignette and barrel bulge run in screen space.',
  section: 'Highlights',
  tags: ['addParallelFilters', 'addThreshold', 'addBlur', 'addGlow', 'addVignette', 'addBarrel', 'enableFilters', 'add.star', 'add.grid'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md', 'repo/skills/graphics-and-shapes/SKILL.md', 'repo/skills/tweens/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
