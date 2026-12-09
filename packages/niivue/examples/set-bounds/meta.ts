// niivue example: Set Bounds Live
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Set Bounds Live',
  summary:
    'setBounds([x1, y1, x2, y2]) moves and resizes the region of the canvas a Niivue draws into, so a viewer can slide around or shrink inside a shared canvas.',
  section: 'Bounds',
  tags: ['setBounds', 'bounds', 'showBoundsBorder'],
  docs: ['repo/packages/docs/docs/bounds.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
