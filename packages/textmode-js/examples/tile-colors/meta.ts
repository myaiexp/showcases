// textmode-js example: Tile colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tile colours',
  summary:
    'A tileset whose icons carry their own colours is drawn with useTileColors() on and off. Off, the icons are recoloured by charColor and cellColor like any glyph; on, the authored colours show.',
  section: 'Fonts and Tilesets',
  tags: ['useTileColors', 'loadTileset', 'charColor'],
  docs: ['repo/docs/fonts-and-tilesets.md', 'repo/docs/characters-and-colors.md', 'repo/api/textmode.js/classes/Textmodifier/methods/useTileColors.md', 'repo/api/textmode.js/classes/Textmodifier/methods/loadTileset.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
