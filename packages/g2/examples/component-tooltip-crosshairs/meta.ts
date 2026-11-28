// g2 example: A shared tooltip with crosshairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A shared tooltip with crosshairs',
  summary:
    'Daily temperatures for New York and San Francisco with one shared tooltip per date, crosshairs at the pointer and hollow markers on each line. Cards walk the tooltip along the year with tooltip:show.',
  section: 'Chart Component',
  tags: ['tooltip', 'crosshairs', 'crosshairsY', 'markerType', 'tooltip:show'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/component/tooltip.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
