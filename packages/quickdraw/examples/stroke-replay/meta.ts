// quickdraw example: Stroke Replay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stroke Replay',
  summary:
    'A scripted pointer sketches a landscape while store.listen logs every diff. A second, read-only board then replays the log: applyDiff moves forward, invertDiff of the same diffs moves backward, and a scrubber steps through them by hand.',
  section: 'Highlights',
  tags: ['store.listen', 'applyDiff', 'invertDiff', 'Diff', 'readonly'],
  docs: [
    'repo/apps/docs/content/data-model.mdx',
    'repo/apps/docs/content/persistence.mdx',
    'repo/packages/core/src/store.js',
    'repo/packages/core/types/index.d.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
