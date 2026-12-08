// billboard-js example: Generate with Resolvers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Generate with Resolvers',
  summary:
    'In the ESM build every chart type is a function you call. Spread bar() into bb.generate, and name each series\' type with bar() or line().',
  section: 'Getting Started',
  tags: ['bb.generate', 'bar()', 'line()', 'grid()', 'data.types', 'ESM resolvers'],
  docs: [
    'repo/MODULE_IMPORTS.md',
    'repo/README.md',
    'repo/src/config/Options/data/data.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
