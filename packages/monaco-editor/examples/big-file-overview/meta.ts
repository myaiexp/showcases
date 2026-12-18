// monaco-editor example: A long file at a glance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A long file at a glance',
  summary: 'Twelve hundred lines of TypeScript with #region and MARK: comments: the minimap shows them as section headings, sticky scroll pins the enclosing class and method while scrolling, and one action folds every region.',
  section: 'Highlights',
  tags: ['minimap.showRegionSectionHeaders', 'minimap.showMarkSectionHeaders', 'stickyScroll', 'showFoldingControls', 'editor.foldAllMarkerRegions', 'setScrollTop', 'getTopForLineNumber'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
