// blockly example: Variable Names in Generated Code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Variable Names in Generated Code',
  summary:
    'A variable field returns an ID, not a name. getVariableName turns names such as \'player score\', \'3rd place\' or \'class\' into legal, unique identifiers, so the generated JavaScript always parses.',
  section: 'Variables',
  tags: ['getVariableName', 'nameDB_', 'NameType.VARIABLE', 'variables_get', 'variables_set'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/variables.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
