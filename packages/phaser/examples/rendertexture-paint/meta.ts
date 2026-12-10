// phaser example: RenderTexture Painting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RenderTexture Painting',
  summary:
    'A RenderTexture is a canvas you stamp textures onto. Dragging stamps a tinted brush along the pointer path, and render() flushes the command buffer. The card paints a looping scribble by itself.',
  section: 'Render Textures',
  tags: ['add.renderTexture', 'stamp', 'render', 'fill', 'clear'],
  docs: ['repo/skills/render-textures/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
