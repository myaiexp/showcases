// tegaki example: Quality Segment Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quality Segment Size',
  summary:
    'quality.segmentSize caps how long a drawn segment may be when the ink\'s width varies; a tapered stroke drawn with 30px segments shows steps, the same at 2px is smooth, and a slider retunes the coarse one.',
  section: 'Vanilla engine',
  tags: ['quality.segmentSize', 'taperPlugin', 'engine.update'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
