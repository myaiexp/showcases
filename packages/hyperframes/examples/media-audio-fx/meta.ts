// hyperframes example: Audio effects chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Audio effects chain',
  summary:
    'An arpeggio runs through a data-fx-chain of a low-pass filter and an echo, and a lane in data-automation addresses the low-pass by node id, fx.n1.frequency, sweeping it from 300 Hz up to 12 kHz and back. The chain is written the way the docs do, with JSON in an attribute and quotes as entities. The player starts muted: unmute to listen.',
  section: 'Media',
  tags: ['data-fx-chain', 'data-automation', 'lowpass', 'delay', 'fx.n1.frequency', 'audio'],
  docs: [
    'repo/docs/reference/audio-effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
