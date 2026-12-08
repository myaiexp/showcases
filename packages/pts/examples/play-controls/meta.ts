// pts example: Play Controls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Play Controls',
  summary:
    'A spinning wheel that moves only while its space plays. Buttons call replay, pause, stop and playOnce, and the readout shows isPlaying and the frame count.',
  section: 'Space',
  tags: ['space.play', 'space.pause', 'space.resume', 'space.stop', 'space.replay', 'space.playOnce', 'space.isPlaying'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md', 'repo/src/Space.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
