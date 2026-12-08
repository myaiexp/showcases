// tegaki example: Style Color
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Color',
  summary:
    'The ink is painted in the container\'s CSS color, picked up again whenever it changes; a color picker sets container.style.color and the strokes already drawn change with it.',
  section: 'Styling',
  tags: ['color', 'container style', 'currentColor'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/renderer/src/core/render-elements.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
