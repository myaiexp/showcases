// shiki example: Decoration tagName and properties
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Decoration tagName and properties',
  summary:
    'tagName picks the element a decoration creates (span by default) and properties sets its attributes. The same word becomes a mark, an underline, a deleted run or a real link, depending on the tag.',
  section: 'Decorations',
  tags: ['decorations', 'tagName', 'properties', 'DecorationItem', 'alwaysWrap'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
