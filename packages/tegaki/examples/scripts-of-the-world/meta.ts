// tegaki example: Eight Scripts, One Pen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Eight Scripts, One Pen',
  summary:
    'One TegakiEngine writes a greeting in Latin, Japanese, Arabic, Devanagari, Korean, Hebrew, Bengali and Chinese, swapping the text and the bundled font with engine.update after each onComplete, so every script is drawn in its own stroke order and shaped by harfbuzz (joined Arabic, Devanagari conjuncts, right-to-left).',
  section: 'Highlights',
  tags: ['engine.update', 'engine.restart', 'onComplete', 'direction', 'tegaki/fonts/*', 'taperPlugin', 'harfbuzz shaper'],
  docs: [
    'repo/README.md',
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/website/src/content/docs/guides/shaping.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
