// phaser example: Pause, seek and time scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pause, seek and time scale',
  summary:
    'One looping tween is steered through its playback methods: pause, resume, setTimeScale, updateTo and seek. The progress bar reads tween.progress, and the caption names the call being made.',
  section: 'Tweens',
  tags: ['tween.pause', 'resume', 'setTimeScale', 'seek', 'restart', 'updateTo', 'progress'],
  docs: ['repo/skills/tweens/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
