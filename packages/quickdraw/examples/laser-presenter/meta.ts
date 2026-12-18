// quickdraw example: Laser Presenter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Laser Presenter',
  summary:
    'A scripted presenter talks through a planning board with the laser tool, underlining and circling each step. The glowing trails fade on their own and never enter the store or its undo history.',
  section: 'Highlights',
  tags: ["setTool('laser')", 'getScribbles', 'fitContent', 'store.size'],
  docs: [
    'repo/README.md',
    'repo/apps/docs/content/headless.mdx',
    'repo/apps/docs/content/shortcuts.mdx',
    'repo/packages/core/types/index.d.ts',
    'repo/packages/core/src/editor.js',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
