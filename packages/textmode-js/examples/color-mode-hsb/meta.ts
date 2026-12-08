// textmode-js example: Colour modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour modes',
  summary:
    'colorMode() makes the same three numbers mean rgb, hsl or hsb. A hue sweep in hsb and hsl uses ranges of 360, 100, 100, and rgb mode uses a single max of 1.',
  section: 'Characters and Colors',
  tags: ['colorMode', 'hsb', 'hsl', 'rgb', 'charColor', 'cellColor'],
  docs: ['repo/docs/characters-and-colors.md', 'repo/api/textmode.js/classes/Textmodifier/methods/colorMode.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
