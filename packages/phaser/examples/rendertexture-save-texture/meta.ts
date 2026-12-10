// phaser example: RenderTexture saveTexture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RenderTexture saveTexture',
  summary:
    'A RenderTexture is built from a Container of shapes with draw(), then saveTexture registers it by key. Many ordinary images and sprites then use that texture, which draws once but is used everywhere.',
  section: 'Render Textures',
  tags: ['draw', 'saveTexture', 'add.container', 'add.image'],
  docs: ['repo/skills/render-textures/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
