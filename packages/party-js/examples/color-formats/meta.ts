// party-js example: color() and Oklab
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'color() and Oklab',
  summary:
    'One red written as hex, rgb(), hsl(), oklab() and oklch(), each parsed with color() and shown as its Oklab l, a, b and alpha. A named colour throws a PartyJSError. Type your own string.',
  section: 'Colors and lighting',
  tags: ['color', 'Color', 'PartyJSError'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/color/color.ts',
    'repo/src/color/parse.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
