// pts example: Resize Callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resize Callback',
  summary:
    'A grid of cells is rebuilt in the player\'s resize callback each time the space changes size. A width slider resizes the pane so the cell count follows.',
  section: 'Space',
  tags: ['IPlayer.resize', 'CanvasSpace.setup resize', 'Create.gridCells'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
