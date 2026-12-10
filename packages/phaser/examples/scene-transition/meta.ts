// phaser example: Scene transition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene transition',
  summary:
    'scene.transition runs the target scene while the source is still on screen, calling onUpdate with progress from 0 to 1. The source slides out through its camera and the target slides in on its transitionstart event.',
  section: 'Scenes',
  tags: ['scene.transition', 'onUpdate', 'transitionstart', 'transitioncomplete', 'cameras.main.setPosition'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
