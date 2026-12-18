// wavesurfer example: Song Sections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Song Sections',
  summary:
    'A 48-second song with one region per section (intro, verse, chorus…), a timeline under it, a minimap above it and a hover line that reads the time. Clicking a section plays only that part; region-in names the section under the cursor.',
  section: 'Highlights',
  tags: ['RegionsPlugin', 'addRegion', 'region.play', 'region-in', 'TimelinePlugin', 'MinimapPlugin', 'HoverPlugin', 'zoom', 'autoCenter'],
  docs: [
    'repo/README.md',
    'repo/src/wavesurfer.ts',
    'repo/src/plugins/regions.ts',
    'repo/src/plugins/timeline.ts',
    'repo/src/plugins/minimap.ts',
    'repo/src/plugins/hover.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
