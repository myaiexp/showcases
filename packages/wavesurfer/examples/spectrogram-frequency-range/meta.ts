// wavesurfer example: Frequency Range and Scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Frequency Range and Scale',
  summary:
    'frequencyMin, frequencyMax and the scale option (linear, logarithmic, mel, bark, erb) reshape the vertical axis.',
  section: 'Spectrogram',
  tags: ['frequencyMin', 'frequencyMax', 'scale', 'labels', 'setOptions'],
  docs: ['repo/README.md', 'repo/src/plugins/spectrogram.ts', 'repo/src/spectrogram-setup.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
