// number-flow example: Mask Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mask Size',
  summary:
    'The fade-out masks at the edges of the number are sized by --number-flow-mask-height (default .25em) and --number-flow-mask-width (default .5em). Sliders set both on the element; the height also pads the number top and bottom.',
  section: 'Styling',
  tags: ['--number-flow-mask-height', '--number-flow-mask-width', 'style.setProperty', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/styles.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
