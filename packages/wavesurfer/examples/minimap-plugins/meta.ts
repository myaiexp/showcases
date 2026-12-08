// wavesurfer example: Minimap With Its Own Plugins
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Minimap With Its Own Plugins',
  summary:
    'The minimap takes WaveSurfer options, so it can carry its own Regions plugin: a song-section map above the waveform with insertPosition \'beforebegin\'.',
  section: 'Minimap',
  tags: ['MinimapPlugin', 'plugins', 'insertPosition', 'RegionsPlugin', 'ready'],
  docs: ['repo/README.md', 'repo/src/plugins/minimap.ts', 'repo/src/plugins/regions.ts', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
