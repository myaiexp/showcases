// wavesurfer example: Windowed Spectrogram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Windowed Spectrogram',
  summary:
    'rendering: \'windowed\' computes only the visible segments of a 48-second song, with progressiveLoading filling in the rest. Zoom and scroll to see segments appear.',
  section: 'Spectrogram',
  tags: ['rendering', 'windowed', 'progressiveLoading', 'progress', 'getLoadingProgress'],
  docs: ['repo/README.md', 'repo/src/plugins/spectrogram.ts', 'repo/src/spectrogram-setup.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
