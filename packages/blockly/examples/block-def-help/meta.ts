// blockly example: Tooltips and Help URL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tooltips and Help URL',
  summary:
    'A block with a tooltip function that changes with its dropdown, and a helpUrl behind the context menu\'s Help item. The tooltip text is mirrored beside the workspace.',
  section: 'Block Definitions',
  tags: ['setTooltip', 'setHelpUrl', 'Tooltip.getTooltipOfObject', 'helpUrl', 'tooltip'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-help.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
