// phaser example: Pause, sleep and wake a scene
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pause, sleep and wake a scene',
  summary:
    'A paused scene stops updating but is still drawn; a sleeping scene stops both and keeps its state. A controller cycles a spinner scene through run, pause, resume, sleep and wake, reading its state flags live.',
  section: 'Scenes',
  tags: ['scene.pause', 'scene.resume', 'scene.sleep', 'scene.wake', 'scene.isPaused', 'scene.isSleeping'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
