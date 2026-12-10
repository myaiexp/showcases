// phaser example: Parallel scenes: a HUD
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parallel scenes: a HUD',
  summary:
    'scene.launch starts a second scene next to the first. The world scene pans its camera and emits a score event, and the HUD scene on top stays put and listens to that event.',
  section: 'Scenes',
  tags: ['scene.launch', 'scene.get', 'events.emit', 'cameras.main.scrollX'],
  docs: ['repo/skills/scenes/SKILL.md', 'repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
