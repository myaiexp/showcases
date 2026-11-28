// VStory example: Wipe direction and fromRatio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Wipe direction and fromRatio',
  summary:
    'Three rects wipe in: from the right edge, from the top edge (the from parameter of the wipe effect), and a third that starts already 40% revealed through fromRatio. Each wipes out again after a pause.',
  section: 'Actions',
  tags: ['appear', 'disappear', 'wipe', 'from', 'fromRatio'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
