// quickdraw example: Minimap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Minimap',
  summary:
    'An inset read-only board renders the same Store as an overview, with the main board’s viewport drawn on it as a frame. Pan the main board and the frame follows; click the minimap and the main camera glides there.',
  section: 'Highlights',
  tags: ['Store', 'readonly', 'viewportPageBounds', 'pageToScreen', 'screenToPage', "on('camera')", 'hand tool'],
  docs: [
    'repo/apps/docs/content/core.mdx',
    'repo/apps/docs/content/headless.mdx',
    'repo/packages/core/types/index.d.ts',
    'repo/packages/core/src/editor.js',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
