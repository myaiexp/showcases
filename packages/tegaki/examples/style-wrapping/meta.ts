// tegaki example: Style Wrapping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Wrapping',
  summary:
    'The engine wraps text to the container\'s width and lays the strokes out again when it changes; a slider resizes the pane and the handwriting reflows onto more or fewer lines.',
  section: 'Styling',
  tags: ['wrapping', 'container width', 'ResizeObserver'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
