// tegaki example: Style Font Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Font Size',
  summary:
    'Tegaki reads font-size from the container\'s own CSS and re-measures when it changes, so a slider that sets container.style.fontSize rescales the strokes with no engine call at all.',
  section: 'Styling',
  tags: ['font-size', 'container style', 'ResizeObserver'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
