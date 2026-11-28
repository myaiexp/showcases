// d3 example: One number, five locales
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One number, five locales',
  summary:
    'One amount counting up and down in five locales made with formatLocale: US, Finnish (comma decimal, space groups, trailing €, a true minus sign), Swiss, Indian (grouping [3, 2]) and Egyptian Arabic with its own numerals. Each is the same "$,.2f" specifier, tweened with transition.textTween.',
  section: 'd3-format',
  tags: ['formatLocale', 'locale.format', 'transition.textTween', 'interpolateNumber', 'easeCubicOut'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-format.md', 'repo/docs/d3-transition/modifying.md', 'repo/docs/d3-interpolate/value.md', 'repo/docs/d3-ease.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
