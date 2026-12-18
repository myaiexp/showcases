// quickdraw example: Live Mirror
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live Mirror',
  summary:
    'Two boards built over one Store: a dark overview and a light board zoomed in on the middle. A stroke, a shape and a drag made on one appear on the other as they happen, because both render the same records.',
  section: 'Highlights',
  tags: ['Store', 'store option', 'createQuickdraw', 'setCamera', 'store.listen'],
  docs: [
    'repo/apps/docs/content/core.mdx',
    'repo/apps/docs/content/data-model.mdx',
    'repo/packages/core/types/index.d.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
