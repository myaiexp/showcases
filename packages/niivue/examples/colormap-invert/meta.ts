// niivue example: Invert a Colormap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Invert a Colormap',
  summary:
    'Setting colormapInvert on a volume reverses its colormap so low values take the colours high values had. It needs updateGLVolume to show.',
  section: 'Colormaps',
  tags: ['colormapInvert', 'updateGLVolume', 'colormap'],
  docs: ['repo/packages/docs/docs/colormaps.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
