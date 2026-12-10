// phaser example: Shader Game Object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shader Game Object',
  summary:
    'this.add.shader takes a config with inline fragmentSource and a setupUniforms callback that feeds a time uniform every frame, drawing an animated plasma on a quad.',
  section: 'v4 Rendering',
  tags: ['add.shader', 'fragmentSource', 'setupUniforms', 'initialUniforms', 'outTexCoord'],
  docs: ['repo/skills/v4-new-features/SKILL.md', 'repo/docs/Phaser 4 Shader Guide/Phaser 4 Shader Guide.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
