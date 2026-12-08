// pts example: Waveform Scope
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Waveform Scope',
  summary:
    'Press Play: timeDomainTo maps the waveform of a triangle oscillator onto a flat scope and, with a [2π, 1] size, onto a circle where the samples become angle and radius.',
  section: 'Sound',
  tags: ['Sound.generate', 'Sound.analyze', 'Sound.timeDomainTo', 'Sound.frequency', 'Const.two_pi'],
  docs: ['repo/docs.md', 'repo/guide/md/_0800_Sound.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  audio: true,
  added: '2026-12-08',
});
