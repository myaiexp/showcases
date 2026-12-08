// tegaki example: Show the Text Overlay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Show the Text Overlay',
  summary:
    'showOverlay tints the real selectable text that sits under the canvas, red at 40% opacity, so the layout the strokes are placed against is visible; a toggle flips it with engine.update.',
  section: 'Vanilla engine',
  tags: ['showOverlay', 'engine.update', 'overlay'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
