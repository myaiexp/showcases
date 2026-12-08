// textmode-js example: Inspecting the glyph source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inspecting the glyph source',
  summary:
    't.font.characters and characterMap list every glyph of the active font; the sketch pages through them, one grid at a time. A slider sets fontSize(), which rebuilds the atlas and the grid.',
  section: 'Fonts and Tilesets',
  tags: ['t.font', 'characters', 'characterMap', 'fontSize'],
  docs: ['repo/docs/fonts-and-tilesets.md', 'repo/api/textmode.js/classes/Textmodifier/methods/fontSize.md', 'repo/api/textmode.js/namespaces/fonts/classes/TextmodeFont.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
