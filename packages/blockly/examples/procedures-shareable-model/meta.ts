// blockly example: Procedure Data Models
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedure Data Models',
  summary:
    'The block-shareable-procedures plugin keeps each procedure in a backing model. Code adds, deletes and renames parameters on the model and the definition block redraws, because the model triggers a procedure update.',
  section: 'Procedures',
  tags: ['ObservableProcedureModel', 'ObservableParameterModel', 'unregisterProcedureBlocks', 'defineBlocks', 'getProcedureMap', 'insertParameter', 'setName', 'getProcedureModel'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/using-procedures.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/creating-custom-procedure-data-models.mdx',
    'repo/packages/plugins/block-shareable-procedures/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
