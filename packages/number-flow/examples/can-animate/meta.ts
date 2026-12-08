// number-flow example: canAnimate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'canAnimate',
  summary:
    'canAnimate is true when the browser supports what the animations need: CSS mod(), linear() easing in the Web Animations API, and CSS.registerProperty. The example probes the first two itself and shows them next to the exported flag and a flow that animates only when it is true.',
  section: 'Utilities',
  tags: ['canAnimate', 'mod()', 'linear()', 'registerProperty', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/styles.ts',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
