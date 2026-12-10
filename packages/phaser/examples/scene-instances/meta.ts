// phaser example: Scene instances from one class
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene instances from one class',
  summary:
    'scene.add creates scenes at runtime, so one class can run as four independent instances, each with its own key, data and camera viewport. A timer removes them and adds a fresh set.',
  section: 'Scenes',
  tags: ['scene.add', 'scene.remove', 'cameras.main.setViewport', 'scene autoStart'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
