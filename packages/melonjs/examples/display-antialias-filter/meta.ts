// melonjs example: antiAlias, textureFilter and Smoothing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'antiAlias, textureFilter and Smoothing',
  summary:
    'antiAlias is three switches in one: the texture filter while textureFilter is auto, the canvas image smoothing, and the CSS image-rendering of the whole frame. setTextureFilter splits the texture half off, so sprites stay crisp while the canvas keeps its own smoothing.',
  section: 'Display and scaling',
  tags: ['antiAlias', 'textureFilter', 'setAntiAlias', 'setTextureFilter', 'nearest', 'linear', 'linear-mipmap', 'imageSmoothingEnabled'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-display-and-scaling/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
