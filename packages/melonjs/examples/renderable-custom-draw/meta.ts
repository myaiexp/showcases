// melonjs example: Custom Renderable: update returns true, draw reads this.pos
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Renderable: update returns true, draw reads this.pos',
  summary:
    'A Renderable subclass draws a radar sweep with immediate-mode calls. The toggle drops the pos offset to show the classic bug, an object stuck at the container\'s origin.',
  section: 'Renderables',
  tags: ['Renderable', 'Renderable.update', 'Renderable.draw', 'anchorPoint', 'renderer.fillRect', 'renderer.strokeLine'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
