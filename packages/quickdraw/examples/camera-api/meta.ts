// quickdraw example: Camera API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera API',
  summary:
    'setCamera with and without animation, pan by a screen delta and zoomAt about a screen point move the view, while editor.on("camera") feeds a live readout and screenToPage converts the pointer into page coordinates.',
  section: 'Headless & custom UI',
  tags: ['setCamera', 'pan', 'zoomAt', 'screenToPage', "editor.on('camera')"],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
