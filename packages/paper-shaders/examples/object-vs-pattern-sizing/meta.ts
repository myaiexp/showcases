// Paper Shaders example: object sizing against pattern sizing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Object sizing vs pattern sizing',
  summary:
    'The package exports two sizing defaults. defaultObjectSizing (fit contain) scales the graphic with its box, as shapes like the smoke ring want; defaultPatternSizing (fit none) keeps a fixed pixel scale, so a bigger box shows more of an endless pattern. The same voronoi cells under each, in boxes that grow and shrink.',
  section: 'Sizing',
  tags: ['defaultObjectSizing', 'defaultPatternSizing', 'ShaderFitOptions', 'u_fit', 'voronoiFragmentShader', 'ResizeObserver'],
  docs: [
    'repo/packages/shaders/src/shader-sizing.ts',
    'repo/packages/shaders/src/shaders/voronoi.ts',
    'repo/packages/shaders-react/src/shaders/voronoi.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
