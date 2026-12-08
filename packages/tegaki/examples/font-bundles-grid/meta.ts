// tegaki example: The Thirteen Bundles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The Thirteen Bundles',
  summary:
    'All thirteen font bundles that ship with Tegaki, each written by its own engine in one grid, with a sample in the script it covers: Latin cursives, two single-line pen fonts, Arabic, Hebrew, Devanagari, Bengali, Japanese, Korean and Chinese.',
  section: 'Fonts',
  tags: ['tegaki/fonts', 'TegakiBundle', 'scripts'],
  docs: [
    'repo/README.md',
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/renderer/src/types.ts',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
