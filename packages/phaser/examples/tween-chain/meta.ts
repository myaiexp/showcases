// phaser example: Tween chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tween chain',
  summary:
    'tweens.chain plays tween configs one after another on the same target. A ball slides, drops with a bounce, grows, and fades, then the whole chain loops; the readout shows which step is current.',
  section: 'Tweens',
  tags: ['tweens.chain', 'tweens', 'loop', 'loopDelay', 'onLoop', 'currentIndex'],
  docs: ['repo/skills/tweens/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
