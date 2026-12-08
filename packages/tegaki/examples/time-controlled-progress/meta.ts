// tegaki example: Controlled Progress
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Controlled Progress',
  summary:
    'Controlled time can be given as a share of the timeline instead of seconds, either as { mode: \'controlled\', value, unit: \'progress\' } or as the shorthand string \'50%\'; one slider drives an engine in each spelling.',
  section: 'Time control',
  tags: ['time', 'controlled', 'progress', 'unit', 'percent string'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/renderer/src/core/types.ts',
    'repo/packages/renderer/src/lib/timeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
