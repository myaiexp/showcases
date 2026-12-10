// shiki example: Decoration alwaysWrap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Decoration alwaysWrap',
  summary:
    'When a decoration covers exactly one token, Shiki puts the properties on that token span instead of adding an element. alwaysWrap: true forces a new wrapper element; toggle it and compare the printed HTML around the word.',
  section: 'Decorations',
  tags: ['decorations', 'alwaysWrap', 'properties', 'DecorationItem'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
