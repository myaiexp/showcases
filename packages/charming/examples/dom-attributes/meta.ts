// charming example: DOM attributes: snake_case, kebab-case and style_
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'DOM attributes: snake_case, kebab-case and style_',
  summary:
    'Interpolating an object where attributes go sets them on the element. snake_case keys become kebab-case attributes (aria_label is aria-label), kebab-case keys work too, and a style_ prefix sets one CSS property. The button\'s markup is printed beneath it as its colours are driven over time.',
  section: 'DOM',
  tags: ['cm.html', 'attributes', 'aria_label', 'style_', 'snake_case', 'kebab-case'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
