// textmode-js example: Custom loading screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom loading screen',
  summary:
    'While setup() waits for three seconds, a ring of glowing asterisks drawn by t.loading.draw() spins in place of the default spinner. When setup resolves the loading layer fades out and the sketch\'s own spinning square appears.',
  section: 'Loading and Errors',
  tags: ['loading.draw', 'loadingScreen', 'setup', 'LoadingScreenRendererContext'],
  docs: ['repo/docs/loading-and-errors.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
