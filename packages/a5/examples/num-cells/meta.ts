// a5 example: getNumCells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "getNumCells",
  summary:
    "The number of cells at each resolution from 0 to 30 on a log-scale bar chart: 12, 60, 240, 960, then four times more each time.",
  section: "Cell Info",
  tags: ["getNumCells"],
  docs: ["repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
