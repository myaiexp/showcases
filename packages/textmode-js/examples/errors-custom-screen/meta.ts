// textmode-js example: Custom error screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom error screen',
  summary:
    'A spinning square runs for two seconds and then draw() throws. Instead of the default error page, the renderer given to t.errors.draw() writes the error title and message as a wavy line on a dark red background. Restart to see it again; cards show the same renderer called directly.',
  section: 'Loading and Errors',
  tags: ['errors.draw', 'ErrorScreenRendererContext', 'throw in draw'],
  docs: ['repo/docs/loading-and-errors.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
