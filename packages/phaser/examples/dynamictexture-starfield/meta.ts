// phaser example: DynamicTexture Starfield
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'DynamicTexture Starfield',
  summary:
    'addDynamicTexture makes a texture owned by the Texture Manager. Hundreds of star stamps with random alpha and scale are drawn into it once, then three images use the same key and scroll at different speeds.',
  section: 'Render Textures',
  tags: ['textures.addDynamicTexture', 'stamp', 'render', 'fill', 'TileSprite'],
  docs: ['repo/skills/render-textures/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
