// d3 example: Brighter and darker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Brighter and darker",
  summary: "color.brighter(k) and color.darker(k) over a row of base colours, each stepped from k = -2 to 2. D3 scales the RGB channels by 1.5^k per step (an hsl or lab base keeps its own space). The slider sets the step size.",
  section: "d3-color",
  tags: ["color.brighter","color.darker","color.formatHex","rgb","hcl","schemeTableau10"],
  docs: ["repo/docs/d3-color.md","repo/docs/d3-scale-chromatic/categorical.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
