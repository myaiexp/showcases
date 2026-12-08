// melonjs example: Stage lifecycle: onResetEvent and onDestroyEvent across state.change
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stage lifecycle: onResetEvent and onDestroyEvent across state.change',
  summary:
    'Two Stages registered under MENU and PLAY and swapped with state.change. Each entry builds the scene again in onResetEvent, and the outgoing Stage is destroyed first.',
  section: 'Scenes and state',
  tags: ['Stage', 'state.set', 'state.change', 'state.isCurrent', 'onResetEvent', 'onDestroyEvent', 'timer.setInterval'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
