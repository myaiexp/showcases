// phaser example: Tween callbacks and events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tween callbacks and events',
  summary:
    'A tween with yoyo, repeat and loop counts every callback it fires and prints the tallies. When it completes, the scene waits a moment and builds it again.',
  section: 'Tweens',
  tags: ['onStart', 'onUpdate', 'onYoyo', 'onRepeat', 'onLoop', 'onComplete', 'tween.on'],
  docs: ['repo/skills/tweens/SKILL.md', 'repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
