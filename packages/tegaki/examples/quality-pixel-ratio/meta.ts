// tegaki example: Quality Pixel Ratio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quality Pixel Ratio',
  summary:
    'quality.pixelRatio multiplies the canvas\'s backing resolution on top of devicePixelRatio; the same text drawn at 0.25 and at 2 shows the blur against the crisp edge, and a slider retunes the first one.',
  section: 'Vanilla engine',
  tags: ['quality.pixelRatio', 'supersampling', 'engine.update'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
