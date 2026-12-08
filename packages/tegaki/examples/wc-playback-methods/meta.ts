// tegaki example: Playback Methods and Readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Playback Methods and Readout',
  summary:
    'The element exposes play(), pause(), seek(), restart() and read-only currentTime, duration, isPlaying and isComplete; buttons call each method and a readout polls the four properties.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'play', 'pause', 'seek', 'restart', 'currentTime', 'duration', 'isPlaying', 'isComplete'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
