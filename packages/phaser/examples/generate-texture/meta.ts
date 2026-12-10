// phaser example: Generate a texture from Graphics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Generate a texture from Graphics',
  summary:
    'Draw once, stamp many times: Graphics.generateTexture bakes a drawing into a texture, and a cloud of images then reuses it for the cost of one sprite each. The source Graphics is destroyed after baking.',
  section: 'Graphics and Shapes',
  tags: ['generateTexture', 'add.graphics', 'add.image', 'textures.exists'],
  docs: ['repo/skills/graphics-and-shapes/SKILL.md', 'repo/skills/sprites-and-images/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
