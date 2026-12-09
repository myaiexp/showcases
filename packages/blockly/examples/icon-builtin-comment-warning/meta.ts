// blockly example: Built-in Icons: Comment and Warning
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Built-in Icons: Comment and Warning',
  summary:
    'A block gets a comment icon with setCommentText and a warning icon with setWarningText, driven by its own field. The bubbles are opened and closed through getIcon and setBubbleVisible.',
  section: 'Icons',
  tags: ['setCommentText', 'setWarningText', 'getIcon', 'IconType.COMMENT', 'IconType.WARNING', 'setBubbleVisible', 'getCommentText'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/use-bubbles.mdx',
    'repo/packages/docs/docs/codelabs/validation-and-warnings/displaying-warnings.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
