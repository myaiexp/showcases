// phaser example: Render Node Tree
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Render Node Tree',
  summary:
    'renderNodes.setDebug records one frame of the renderer and debugToString prints the tree of render nodes that drew it. A small scene with an image, a graphics shape, a filtered image and a tilesprite is captured.',
  section: 'v4 Rendering',
  tags: ['renderer.renderNodes', 'setDebug', 'debugToString', 'RenderNode'],
  docs: ['repo/skills/v4-new-features/SKILL.md', 'repo/docs/Phaser 4 Shader Guide/Phaser 4 Shader Guide.md', 'repo/docs/Phaser 4 Rendering Concepts/Phaser 4 Rendering Concepts.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
