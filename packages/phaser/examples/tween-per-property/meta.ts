// phaser example: Per-property tween config
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-property tween config',
  summary:
    'Each property of a tween can carry its own duration, ease and delay. Here x moves with a bounce over 2 seconds, y with a cubic ease over 1, and alpha and scale have their own timing, so one object draws a looping curve.',
  section: 'Tweens',
  tags: ['per-property config', 'value', 'duration', 'ease', 'delay', 'props'],
  docs: ['repo/skills/tweens/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
