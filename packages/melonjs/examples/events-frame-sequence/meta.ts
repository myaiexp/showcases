// melonjs example: The per-frame events: update, draw, and what a pause stops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The per-frame events: update, draw, and what a pause stops',
  summary:
    'GAME_BEFORE_UPDATE, GAME_UPDATE, GAME_AFTER_UPDATE and the draw pair are counted against each other. A frame where no update reported a change is not drawn, and GAME_UPDATE stops while the state is paused.',
  section: 'Events',
  tags: ['event.GAME_BEFORE_UPDATE', 'event.GAME_UPDATE', 'event.GAME_AFTER_UPDATE', 'event.GAME_BEFORE_DRAW', 'event.GAME_AFTER_DRAW', 'event.WORLD_STEP', 'state.pause'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
