// opentype-js example: Ligatures option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ligatures option',
  summary:
    'features { liga: false } against the default on Fira Sans: office, fifty and flight with their fi and fl ligatures on and off.',
  section: 'Render Options',
  tags: ['features', 'liga', 'rlig', 'GlyphRenderOptions'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
