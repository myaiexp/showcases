// wavesurfer example: Phrase Finder
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Phrase Finder',
  summary:
    'Reads the decoded samples, finds the silences between spoken phrases and adds a labelled region for each one. Click a phrase to play it, loop it, and tune what counts as a silence.',
  section: 'Highlights',
  tags: ['getDecodedData', 'addRegion', 'clearRegions', 'region.play', 'region-out', 'RegionsPlugin', 'TimelinePlugin'],
  docs: ['repo/README.md', 'repo/src/wavesurfer.ts', 'repo/src/plugins/regions.ts', 'repo/src/plugins/timeline.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
