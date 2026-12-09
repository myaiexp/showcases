// blockly example: Custom Icon With a Bubble
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Icon With a Bubble',
  summary:
    'A sticky-note icon that opens a speech-bubble with its own SVG content. The icon implements IHasBubble and the bubble subclasses Blockly.bubbles.Bubble, sizing itself with setSize.',
  section: 'Icons',
  tags: ['IHasBubble', 'bubbles.Bubble', 'setBubbleVisible', 'bubbleIsVisible', 'contentContainer', 'setSize', 'onLocationChange'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/use-bubbles.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/creating-custom-bubbles.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/basic-implementation.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
