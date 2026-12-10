// phaser example: Scene frame events in order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene frame events in order',
  summary:
    'Each frame a scene emits preupdate, update, then calls its own update(), then postupdate, prerender and render. This example records the order in which they actually fire and prints one frame\'s list with a frame counter.',
  section: 'Data and Events',
  tags: ['Scenes.Events.PRE_UPDATE', 'UPDATE', 'POST_UPDATE', 'PRE_RENDER', 'RENDER', 'Scene.update'],
  docs: ['repo/skills/events-system/SKILL.md', 'repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
