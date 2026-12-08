// textmode-js example: fontSource option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'fontSource option',
  summary:
    'textmode.create() starts straight from a bundled Caveat font through the fontSource option, so every glyph on the canvas is handwriting. The caption reports how many glyphs the loaded font provides.',
  section: 'Fonts and Tilesets',
  tags: ['fontSource', 'fontSize', 't.font'],
  docs: ['repo/docs/fonts-and-tilesets.md', 'repo/api/textmode.js/classes/Textmodifier/methods/fontSize.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
