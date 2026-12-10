// phaser example: Number tween counter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Number tween counter',
  summary:
    'addCounter tweens a plain number with no target. Its value drives a score display, a bar and a ring in onUpdate, which is how to animate anything that is not a game object property.',
  section: 'Tweens',
  tags: ['tweens.addCounter', 'getValue', 'from', 'to', 'onUpdate'],
  docs: ['repo/skills/tweens/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
