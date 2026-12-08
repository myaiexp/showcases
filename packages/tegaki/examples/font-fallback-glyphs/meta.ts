// tegaki example: Characters Outside the Subset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Characters Outside the Subset',
  summary:
    'A bundle holds strokes for a generated character set only; Caveat has no accented letters, so é and ñ are drawn without animation from its full font, while Hershey Script has them in its set; a readout counts the entries with no glyph.',
  section: 'Fonts',
  tags: ['fullFamily', 'fallback glyphs', 'timeline.entries', 'hasGlyph'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/bundle-registry.ts',
    'repo/packages/renderer/src/core/types.ts',
    'repo/packages/renderer/src/core/drawGlyph.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
