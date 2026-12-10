// phaser example: Game object lifecycle events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Game object lifecycle events',
  summary:
    'The scene reports when a game object joins its display list, and each object reports its own destroy event. Objects spawn on a timer and are destroyed after a moment, with every event printed to a log.',
  section: 'Data and Events',
  tags: ['addedtoscene', 'removedfromscene', 'destroy', 'Scenes.Events.ADDED_TO_SCENE', 'once'],
  docs: ['repo/skills/events-system/SKILL.md', 'repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
