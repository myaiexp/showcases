// pts example: Oscillator Spectrum Bars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Oscillator Spectrum Bars',
  summary:
    'Press Play: Sound.generate makes a sine, square, sawtooth or triangle oscillator, analyze(128) attaches an analyzer, and freqDomainTo turns the spectrum into colourful bars you can retune with sliders.',
  section: 'Sound',
  tags: ['Sound.generate', 'Sound.analyze', 'Sound.freqDomainTo', 'Sound.frequency', 'Sound.volume', 'Sound.start', 'Sound.stop'],
  docs: ['repo/docs.md', 'repo/guide/md/_0800_Sound.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  audio: true,
  added: '2026-12-08',
});
