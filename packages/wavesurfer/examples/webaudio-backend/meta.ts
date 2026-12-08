// wavesurfer example: Web Audio Backend
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Web Audio Backend',
  summary: 'backend: "WebAudio" plays through an AudioContext instead of an audio element, which means there is no media element to reach.',
  section: 'Options',
  tags: ['backend', 'WebAudio', 'getMediaElement'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/webaudio.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
