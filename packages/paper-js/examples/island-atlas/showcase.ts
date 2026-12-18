// paper-js showcase: Island atlas
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Island atlas',
  summary:
    'A sea chart that surveys a new island every time: a noisy coastline, depth bands and height contours offset from one coarse polygon, names set along the coast and a river, and a compass rose built from booleans. Drag to plot a route; the stretches over land become a portage, and the length reads in leagues.',
  tags: ['offset', 'smooth', 'getIntersections', 'PathText', 'subtract', 'intersect', 'Group#buffered', 'dashArray', 'Tool', 'exportSVG'],
  docs: [
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/CompoundPath/class.txt',
    'repo/content/08-Reference/CurveLocation/class.txt',
    'repo/content/08-Reference/PathText/class.txt',
    'repo/content/08-Reference/TextItem/class.txt',
    'repo/content/08-Reference/Group/class.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/Style/class.txt',
    'repo/content/08-Reference/Gradient/class.txt',
    'repo/content/08-Reference/Project/class.txt',
  ],
  added: '2026-12-19',
});
