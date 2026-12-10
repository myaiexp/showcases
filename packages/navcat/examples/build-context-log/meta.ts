// navcat example: Build context log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Build context log',
  summary:
    'Every generation step is bracketed by BuildContext.start and end, and warnings and info go to its logs. A bar chart reads the times from intermediates.buildContext as the voxel size changes.',
  section: 'Generation Pipeline',
  tags: ['BuildContext', 'BuildContextState', 'times', 'logs', 'intermediates'],
  docs: ['repo/README.md', 'repo/src/generate/build-context.ts', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
