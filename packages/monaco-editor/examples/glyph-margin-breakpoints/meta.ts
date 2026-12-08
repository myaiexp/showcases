// monaco-editor example: Glyph margin breakpoints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph margin breakpoints",
  summary: "With glyphMargin on, clicking the gutter toggles a decoration with glyphMarginClassName and a hover message, as a debugger's breakpoints do.",
  section: "Decorations",
  tags: ['glyphMargin', 'glyphMarginClassName', 'glyphMarginHoverMessage', 'onMouseDown', 'MouseTargetType'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
