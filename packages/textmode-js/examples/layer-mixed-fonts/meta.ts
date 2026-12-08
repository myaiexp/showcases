// textmode-js example: Layers with different glyph sizes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layers with different glyph sizes',
  summary:
    'The same painted sunset is converted twice: once through the base layer\'s large cells and once through a screen-blended layer with a smaller fontSize, so coarse and fine glyph grids overlap. A slider changes the fine layer\'s fontSize.',
  section: 'Layers and Compositing',
  tags: ['layers.add', 'fontSize', 'image', 'grid'],
  docs: ['repo/docs/layers-and-compositing.md', 'repo/docs/media-sources.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
