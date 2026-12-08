// melonjs example: Retry with state.reload (and why state.change to the same state does nothing)
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Retry with state.reload (and why state.change to the same state does nothing)',
  summary:
    'A level that restarts itself after a countdown with state.reload, passing the attempt number to onResetEvent. A change to the state that is already current is a no-op, which the second button shows.',
  section: 'Scenes and state',
  tags: ['state.reload', 'state.change', 'Stage.onResetEvent', 'Tween', 'timer.setTimeout'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
