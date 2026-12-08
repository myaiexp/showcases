// melonjs example: Pausing: what freezes with state.pause and what keeps running
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pausing: what freezes with state.pause and what keeps running',
  summary:
    'World children and pause-aware timers freeze under state.pause, while a Stage\'s own update and a timer made with pauseable false keep going. The counters make the difference visible.',
  section: 'Scenes and state',
  tags: ['state.pause', 'state.resume', 'state.isPaused', 'Stage.update', 'timer.setInterval', 'Tween.updateWhenPaused'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
