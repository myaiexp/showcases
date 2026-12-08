// melonjs example: Soft Text Versus Crisp BitmapText
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Soft Text Versus Crisp BitmapText',
  summary:
    'Text is rasterised by the browser with anti-aliased glyph edges, which an upscale magnifies into grey blocks beside hard-edged sprites; BitmapText draws a hard-edged glyph atlas that survives magnification. Both labels sit beside a pixel sprite at 4x.',
  section: 'Display and scaling',
  tags: ['Text', 'BitmapText', 'antiAlias', 'scaleRounding', 'fillStyle', 'pixel art'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-display-and-scaling/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
