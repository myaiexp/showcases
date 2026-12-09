// blockly example: Grid Snapping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Grid Snapping",
  summary: "A dotted grid that blocks snap to. Pick a grid spacing and drag blocks around, or let the code nudge them; each lands on a grid point.",
  section: "Workspace",
  tags: ["grid.spacing","grid.length","grid.colour","grid.snap","moveBy"],
  docs: [
    "repo/packages/docs/docs/guides/configure/grid.mdx",
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
