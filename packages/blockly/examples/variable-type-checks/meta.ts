// blockly example: Typed Variables Enforce Connection Checks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typed Variables Enforce Connection Checks',
  summary:
    'Number and String variables with their own getters and setters: a Number setter only accepts Number values, a String setter only Strings. Attempts to cross them are tested with the connection checker and logged.',
  section: 'Variables',
  tags: ['variableTypes', 'defaultType', 'output check', 'input check', 'connectionChecker.canConnect'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/variables.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
