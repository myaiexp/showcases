// phaser example: RenderTexture Minimap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RenderTexture Minimap',
  summary:
    'A small RenderTexture with renderMode all and preserve redraws itself every frame. capture() draws scaled-down copies of the moving world objects into it, which makes a live minimap.',
  section: 'Render Textures',
  tags: ['setRenderMode', 'preserve', 'capture', 'fill', 'setScrollFactor'],
  docs: ['repo/skills/render-textures/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
