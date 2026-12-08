// quickdraw example: Hit Test
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hit Test',
  summary:
    'editor.hitTest(px, py) returns the topmost shape under a page point, or null. A scripted pointer wanders over a sample board, and each hover selects what the call finds; in the full view your own pointer does the same.',
  section: 'Headless & custom UI',
  tags: ['hitTest', 'screenToPage', 'setSelection'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js', 'repo/apps/docs/content/headless.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
