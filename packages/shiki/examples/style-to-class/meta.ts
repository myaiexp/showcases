// shiki example: transformerStyleToClass with dual themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerStyleToClass with dual themes',
  summary:
    'transformerStyleToClass replaces every inline colour with a hashed class and collects the rules, which getCSS returns as one stylesheet. With light and dark themes and defaultColor false, the page chooses the colours with a few lines of CSS, and the HTML carries no style attributes at all.',
  section: '@shikijs/transformers',
  tags: ['transformerStyleToClass', 'getCSS', 'themes', 'defaultColor', 'dual themes'],
  docs: [
    'repo/docs/packages/transformers.md',
    'repo/packages/transformers/src/transformers/style-to-class.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
