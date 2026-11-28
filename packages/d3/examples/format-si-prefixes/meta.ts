// d3 example: Fixed versus adaptive SI prefixes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fixed versus adaptive SI prefixes',
  summary:
    'One value sweeps from nano to tera. The "~s" and ".3s" formats choose the SI prefix for each number, while formatPrefix keeps one unit (µ, k) for every number, with its precision chosen by precisionPrefix. The log axis below is labelled with "~s" too.',
  section: 'd3-format',
  tags: ['format', 'formatPrefix', 'precisionPrefix', 'scaleLog', 'axis.tickValues', 'axis.tickFormat', 'symbolTriangle', 'timer'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-format.md', 'repo/docs/d3-scale/log.md', 'repo/docs/d3-axis.md', 'repo/docs/d3-shape/symbol.md', 'repo/docs/d3-timer.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
