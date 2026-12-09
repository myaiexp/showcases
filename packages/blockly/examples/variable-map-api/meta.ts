// blockly example: Variable Map API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Variable Map API',
  summary:
    'The workspace\'s variable map driven from code: createVariable with a type, renameVariable, getVariablesOfType, deleteVariable. Setter blocks follow the renames, and the list beside the workspace shows every variable with its type and ID.',
  section: 'Variables',
  tags: ['getVariableMap', 'createVariable', 'renameVariable', 'deleteVariable', 'getVariablesOfType', 'getAllVariables', 'variables_set'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/variables.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
