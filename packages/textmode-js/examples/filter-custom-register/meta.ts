// textmode-js example: Custom registered filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom registered filter',
  summary:
    'A duotone fragment shader written as a GLSL string is registered with t.filters.register(), with its uniforms mapped to the parameters amount, dark and light. The filter is then called by name like a built-in, and colour pickers set its two tones.',
  section: 'Filters',
  tags: ['filters.register', 'filter', 'FiltersPlugin', 'TextmodeFilterManager'],
  docs: ['repo/docs/filters.md', 'repo/api/textmode.filters.js/classes/TextmodeFilterManager.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
