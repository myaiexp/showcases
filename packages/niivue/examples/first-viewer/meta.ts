// niivue example: Your First Viewer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your First Viewer',
  summary:
    'The basic no-framework page from Getting Started: create a Niivue, attach it to a canvas and load the MNI152 template with loadVolumes. The default view is multiplanar.',
  section: 'Getting Started',
  tags: ['Niivue', 'attachToCanvas', 'loadVolumes'],
  docs: ['repo/packages/docs/docs/index.mdx', 'repo/packages/docs/docs/loading.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
