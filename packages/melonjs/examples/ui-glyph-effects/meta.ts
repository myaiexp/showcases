// melonjs example: Per-Glyph Wave and Shake
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-Glyph Wave and Shake',
  summary:
    'BitmapText glyphEffect offsets and tints every glyph inside the label own draw batch: a travelling wave takes its phase from ctx.x, a shake gives each glyph its own decaying direction. No object per letter.',
  section: 'UI and text',
  tags: ['BitmapText', 'glyphEffect', 'GlyphEffect', 'ctx.time', 'offsetX', 'offsetY', 'out.tint'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-ui-and-text/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
