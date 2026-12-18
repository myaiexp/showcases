// opentype-js example: Neon signature
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neon signature',
  summary:
    'Words in the Vibur script font are traced stroke by stroke and then flicker on like a neon sign: Font.getPaths gives one path per glyph, toPathData turns each into an SVG path to animate.',
  section: 'Highlights',
  tags: ['Font.getPaths', 'Path.toPathData', 'flipY', 'WOFF'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
