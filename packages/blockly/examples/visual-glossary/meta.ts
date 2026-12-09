// blockly example: Visual Glossary
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Visual Glossary',
  summary:
    'A guided tour of Blockly’s vocabulary on a live workspace: the category toolbox and its flyout, trashcan, zoom controls, a block stack, a shadow block, a field changing value, and the mutator and comment icons with the comment bubble opening.',
  section: 'Get Started',
  tags: ['categoryToolbox', 'selectItemByPosition', 'trashcan', 'zoomCenter', 'select', 'shadow', 'setFieldValue', 'CommentIcon', 'setBubbleVisible'],
  docs: [
    'repo/packages/docs/docs/guides/get-started/workspace-anatomy.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/category.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/preset.mdx',
    'repo/packages/docs/docs/guides/configure/zoom.mdx',
    'repo/packages/docs/docs/guides/configure/block_comment.mdx',
    'repo/packages/docs/docs/guides/configure/serialization.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
