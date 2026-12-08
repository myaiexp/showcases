// wavesurfer example: Minimap Overview
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Minimap Overview',
  summary:
    'A minimap of the whole song under a zoomed waveform. The shaded window is what the waveform shows; click or drag it to navigate.',
  section: 'Minimap',
  tags: ['MinimapPlugin', 'height', 'waveColor', 'progressColor', 'minPxPerSec', 'zoom'],
  docs: ['repo/README.md', 'repo/src/plugins/minimap.ts', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
