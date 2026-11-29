// dotlottie example: Track mattes: a layer as a stencil
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Track mattes: a layer as a stencil',
  summary:
    'A matte layer (`td: 1`) is hidden and used as a stencil by the layer right below it, which names the mode in `tt`: 1 alpha, 2 inverted alpha, 3 luma, 4 inverted luma. Four stripes of the same gradient show each mode through a star.',
  section: 'Lottie JSON',
  tags: ['tt', 'td', 'matte', 'alpha matte', 'luma matte', 'tp'],
  docs: [
    'repo/docs/layers.md',
    'repo/docs/constants.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
