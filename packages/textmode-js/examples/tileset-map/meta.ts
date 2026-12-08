// textmode-js example: Tileset character map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tileset character map',
  summary:
    'An inline map of row strings names the tiles \'A\' to \'H\'. The top row draws them by character and the bottom row by numeric glyph index through char(), and a highlight steps through both.',
  section: 'Fonts and Tilesets',
  tags: ['loadTileset', 'map', 'char'],
  docs: ['repo/docs/fonts-and-tilesets.md', 'repo/api/textmode.js/classes/Textmodifier/methods/loadTileset.md', 'repo/api/textmode.js/classes/Textmodifier/methods/char.md', 'repo/api/textmode.js/namespaces/fonts/interfaces/TextmodeTilesetOptions.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
