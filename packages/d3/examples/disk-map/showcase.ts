// d3 showcase: Disk Map
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Disk Map',
  summary:
    'Find out where a fictional laptop\u2019s 180 GB or so went. A zoomable sunburst (or, by toggle, a squarified treemap) lays out about 3,000 files by size, coloured by kind; tap a folder to dive in with hand-written arc tweens, tap the centre to come back. Delete an item to watch the layout re-flow and the freed bytes count up, undo it, or search the names to light every match.',
  tags: [
    'hierarchy',
    'node.sum',
    'node.sort',
    'partition',
    'treemap',
    'treemapSquarify',
    'arc',
    'arc.padAngle',
    'interpolateObject',
    'scaleOrdinal',
    'selection.join',
    'transition.tween',
    'sort',
    'format',
    'randomLogNormal',
    'randomLcg',
    'shuffler',
  ],
  docs: [
    'repo/docs/d3-hierarchy/hierarchy.md',
    'repo/docs/d3-hierarchy/partition.md',
    'repo/docs/d3-hierarchy/treemap.md',
    'repo/docs/d3-shape/arc.md',
    'repo/docs/d3-interpolate/value.md',
    'repo/docs/d3-scale/ordinal.md',
    'repo/docs/d3-selection/joining.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-array/sort.md',
    'repo/docs/d3-format.md',
    'repo/docs/d3-random.md',
    'repo/docs/d3-array/summarize.md',
    'repo/docs/d3-array/transform.md',
  ],
  added: '2026-12-19',
});
