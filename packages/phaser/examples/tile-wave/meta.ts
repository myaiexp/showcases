// phaser example: Tile Wave
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tile Wave',
  summary:
    'Three hundred tiles share one tween whose delay is a grid stagger from the clicked tile, so a bounce and a new colour ripple outward in rings.',
  section: 'Highlights',
  tags: ['tweens.add', 'tweens.stagger', 'grid', 'from', 'yoyo', 'onYoyo', 'setInteractive', 'time.addEvent'],
  docs: ['repo/skills/tweens/SKILL.md', 'repo/skills/input-keyboard-mouse-touch/SKILL.md', 'repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
