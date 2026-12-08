// tegaki example: Create a Bundle from Parts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Create a Bundle from Parts',
  summary:
    'createBundle assembles a bundle from its parts; here every part is read from Italianno\'s own bundle, with no URLs written in code, and the rebuilt bundle writes the same text, though without glyphDataById it takes the unshaped path.',
  section: 'Fonts',
  tags: ['createBundle', 'TegakiBundle', 'glyphDataById', 'shaper'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
