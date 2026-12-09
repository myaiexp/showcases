// blockly example: Typed Variable Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typed Variable Blocks',
  summary:
    'Getter and setter blocks for a \'Panda\' variable type: the field only lists Panda variables, the setter\'s input and the getter\'s output carry the Panda check, and a \'Create panda\' button in a dynamic category makes new ones.',
  section: 'Variables',
  tags: ['field_variable', 'variableTypes', 'defaultType', 'registerToolboxCategoryCallback', 'createVariableButtonHandler', 'registerButtonCallback'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/variables.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/variable.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
