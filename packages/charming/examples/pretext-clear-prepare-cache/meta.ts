// charming example: Pretext clearPrepareCache
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pretext clearPrepareCache',
  summary:
    'layoutTextInPath memoises the measuring of a string by its text and font, so a second layout with a new path is cheaper. cm.clearPrepareCache() empties that cache. Every few seconds the cache is cleared and the same long text is laid out twice, and the two timings are drawn as bars.',
  section: 'Pretext',
  tags: ['cm.clearPrepareCache', 'cm.layoutTextInPath', 'memoised prepare', 'performance.now'],
  docs: ['repo/docs/pretext.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
