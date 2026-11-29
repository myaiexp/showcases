// dotlottie example: Precompositions and refId
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Precompositions and refId',
  summary:
    'A precomp is a list of layers stored once under `assets` and shown by any number of `ty: 0` layers that name it with `refId`. Each instance has its own transform and start time `st`, so four copies of one spinning badge start one after another.',
  section: 'Lottie JSON',
  tags: ['assets', 'precomposition', 'refId', 'ty 0', 'st'],
  docs: [
    'repo/docs/assets.md',
    'repo/docs/layers.md',
    'repo/docs/composition.md',
    'repo/docs/breakdown/precomps.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
