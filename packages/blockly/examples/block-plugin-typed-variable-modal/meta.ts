// blockly example: Typed Variable Modal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typed Variable Modal',
  summary:
    'A \'Create Typed Variable\' button in a dynamic category opens @blockly/plugin-typed-variable-modal: a dialog with a name field and a choice of types (Penguin, Giraffe). Cards create typed variables through the variable map instead of opening the dialog.',
  section: 'Block Plugins',
  tags: ['TypedVariableModal', 'registerToolboxCategoryCallback', 'VariablesDynamic.flyoutCategoryBlocks', 'createVariable', 'registerButtonCallback'],
  docs: [
    'repo/packages/plugins/typed-variable-modal/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/variables.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
