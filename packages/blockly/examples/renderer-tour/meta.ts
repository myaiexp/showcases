// blockly example: Renderer Tour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Renderer Tour',
  summary:
    'One countdown function, with statement, value and boolean connections, drawn by each built-in renderer in turn: thrasos, geras and the Scratch-like zelos. Switching re-injects the workspace and carries the blocks over by saving and loading its state, so edits survive.',
  section: 'Highlights',
  tags: ['renderer', 'thrasos', 'geras', 'zelos', 'serialization.workspaces.save', 'serialization.workspaces.load', 'procedures_defnoreturn', 'procedures_callnoreturn'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/overview.mdx',
    'repo/packages/docs/docs/guides/configure/configuration_struct.mdx',
    'repo/packages/docs/docs/guides/configure/serialization.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/overview.mdx',
    'repo/packages/docs/docs/codelabs/custom-renderer/observe-the-built-in-renderers.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
