// wavesurfer example: Regions on One Channel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Regions on One Channel',
  summary:
    'A split stereo waveform with regions pinned to the left channel, the right channel or both through channelIdx, and a selector for the channel new drag-selected regions go to.',
  section: 'Regions',
  tags: ['channelIdx', 'splitChannels', 'enableDragSelection', 'addRegion'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts', 'repo/src/wavesurfer.ts', 'repo/src/renderer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
