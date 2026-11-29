// hyperframes example: Speed ramp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Speed ramp',
  summary:
    'A rate lane in data-automation changes a clip\'s playback speed over time: normal, then two and a half times faster, then half speed. The burned-in source seconds race ahead and slow down with the drawn curve, and preview, scrubbing and render all read the same lane. The clip is recorded in the page; cards show a still.',
  section: 'Media',
  tags: ['data-automation', 'rate lane', 'speed ramp', 'points', 'video'],
  docs: [
    'repo/docs/reference/speed-ramps.mdx',
    'repo/docs/reference/audio-effects.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
