// phaser example: Scene lifecycle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene lifecycle',
  summary:
    'A scene\'s init, preload, create and update run in that order. Each step writes a line as it runs, the update line keeps counting, and a timer restarts the scene to run it all again.',
  section: 'Scenes',
  tags: ['init', 'preload', 'create', 'update', 'scene.restart', 'load.image'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
