// tegaki example: Preload a Bundle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Preload a Bundle',
  summary:
    'TegakiEngine.preload(bundle) loads a bundle\'s font faces and shaper ahead of time, so an engine created after it draws the first frame complete; the full view times the wait for each font.',
  section: 'Vanilla engine',
  tags: ['TegakiEngine.preload', 'font loading', 'shaper'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
