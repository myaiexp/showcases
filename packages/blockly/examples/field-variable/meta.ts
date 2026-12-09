// blockly example: Variable Field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Variable Field',
  summary:
    'Variable fields that show the workspace\'s variables: one accepts any type, one only \'Number\' and one only \'String\'. The saved value is the variable\'s ID, and the generator turns it into a legal name.',
  section: 'Fields',
  tags: ['field_variable', 'FieldVariable', 'variableTypes', 'defaultType', 'getVariableName', 'workspace.getVariableMap'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/variable.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
