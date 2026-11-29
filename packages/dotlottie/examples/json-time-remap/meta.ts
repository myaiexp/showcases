// dotlottie example: Time remapping a precomposition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Time remapping a precomposition',
  summary:
    'A precomposition layer\'s `tm` maps its time, in seconds, to the precomp\'s own timeline. This one plays a spinner forward at double speed, rewinds half way, holds, then plays on, while a second instance with no remap keeps the original time.',
  section: 'Lottie JSON',
  tags: ['tm', 'time remap', 'precomposition', 'refId'],
  docs: [
    'repo/docs/layers.md',
    'repo/docs/assets.md',
    'repo/docs/breakdown/precomps.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
