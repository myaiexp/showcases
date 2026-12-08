// monaco-editor example: CSS lint rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSS lint rules',
  summary: 'Toggles map to the CSS linter\'s rules (zero units, duplicate and unknown properties, empty rules, id selectors, !important) and the markers follow.',
  section: 'JSON, CSS & HTML',
  tags: ['monaco.css.cssDefaults', 'setOptions', 'lint', 'zeroUnits', 'duplicateProperties'],
  docs: ['repo/src/languages/features/css/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
