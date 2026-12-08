// textmode-js example: Sampled and fixed colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sampled and fixed colours',
  summary:
    'A sunset is converted with the glyph colour and the cell colour each set to sampled (taken from the picture) or fixed (taken from charColor and cellColor). Menus and colour pickers show the four combinations.',
  section: 'Media Conversion',
  tags: ['charColorMode', 'cellColorMode', 'charColor', 'cellColor', 'loadImage'],
  docs: ['repo/docs/media-conversion.md', 'repo/docs/media-sources.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
