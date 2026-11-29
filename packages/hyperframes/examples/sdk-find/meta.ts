// hyperframes example: Query elements and find by text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Query elements and find by text',
  summary:
    'getElements() returns a snapshot of every element (scopedId, tag, start, text and the GSAP tween ids that target it), listed under the film. find({ text }) returns the scoped ids whose own text contains the string; each match gets an outline through setStyle, and passing null removes it again before the next search.',
  section: 'SDK',
  tags: ['getElements', 'find', 'FindQuery', 'scopedId', 'animationIds', 'setStyle'],
  docs: ['repo/docs/sdk/guides/querying-and-editing.mdx', 'repo/docs/sdk/reference/composition.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
