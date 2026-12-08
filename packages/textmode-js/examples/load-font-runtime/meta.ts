// textmode-js example: Loading fonts at runtime
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loading fonts at runtime',
  summary:
    'Three fonts are preloaded in setup() with loadFont(url, false), which returns them without activating, then a selector makes each one active by passing the TextmodeFont back to loadFont().',
  section: 'Fonts and Tilesets',
  tags: ['loadFont', 'setActive', 'TextmodeFont', 'setup'],
  docs: ['repo/docs/fonts-and-tilesets.md', 'repo/api/textmode.js/classes/Textmodifier/methods/loadFont.md', 'repo/api/textmode.js/namespaces/fonts/classes/TextmodeFont.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
