// melonjs example: event.on, once and off: handler and context are both the identity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'event.on, once and off: handler and context are both the identity',
  summary:
    'Four subscriptions to GAME_UPDATE are removed in four ways. off with the wrong context removes nothing, off with the matching one does, the function returned by on is its own off, and once removes itself after one call.',
  section: 'Events',
  tags: ['event.on', 'event.once', 'event.off', 'event.has', 'event.GAME_UPDATE'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
