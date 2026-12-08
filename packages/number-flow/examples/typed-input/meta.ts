// number-flow example: Typed Input
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typed Input',
  summary:
    "A text field drives a flow: each keystroke sets animated = false and updates instantly, committing the field (Enter or blur) sets animated = true and snaps the number to the nearest 100 with a spin.",
  section: 'Animated',
  tags: ['animated', 'update', 'input'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
