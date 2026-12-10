// phaser example: Scene from a plain object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene from a plain object',
  summary:
    'A scene can be a plain object with key, create and update functions. Its extend property copies extra fields and methods onto the scene, so the callbacks can share state through this.',
  section: 'Scenes',
  tags: ['scene config object', 'extend', 'preload', 'create', 'update'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
