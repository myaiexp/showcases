// wavesurfer example: DJ Deck
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'DJ Deck',
  summary:
    'A song on a small deck: wheel zoom, a minimap above, a hover time, a playback-rate slider, a draggable loop region that repeats while playing and cue flags to jump between.',
  section: 'Highlights',
  tags: ['ZoomPlugin', 'MinimapPlugin', 'HoverPlugin', 'RegionsPlugin', 'setPlaybackRate', 'region-out', 'addRegion', 'zoom'],
  docs: ['repo/README.md', 'repo/src/wavesurfer.ts', 'repo/src/plugins/zoom.ts', 'repo/src/plugins/minimap.ts', 'repo/src/plugins/hover.ts', 'repo/src/plugins/regions.ts', 'repo/src/plugins/timeline.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
