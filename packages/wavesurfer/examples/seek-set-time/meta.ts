// wavesurfer example: Seek With setTime
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seek With setTime',
  summary: 'setTime(seconds) jumps to a time, seekTo(ratio) to a fraction of the clip. Two sliders drive them, and each emits timeupdate.',
  section: 'Methods',
  tags: ['setTime', 'seekTo', 'timeupdate', 'getDuration'],
  docs: ['repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
