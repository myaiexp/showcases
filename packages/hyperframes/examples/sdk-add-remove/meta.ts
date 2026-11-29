// hyperframes example: Add and remove elements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add and remove elements',
  summary:
    'addElement(parent, index, html) inserts a single-root HTML fragment under the root at a sibling position (999 appends) and returns the stable hf-id it minted; removeElement(id) deletes it with its children. Each sticker added here lands in the serialized document and appears in the replayed film.',
  section: 'SDK',
  tags: ['addElement', 'removeElement', 'hf-id', 'serialize'],
  docs: ['repo/docs/sdk/guides/querying-and-editing.mdx', 'repo/docs/sdk/reference/composition.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
