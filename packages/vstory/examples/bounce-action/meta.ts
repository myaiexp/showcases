// VStory example: Bounce action
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bounce action',
  summary:
    'Four rects bounce once the default way and with the bounce2, bounce3 and bounce4 curves of the type field. The last row sets dy to change the height of the jump and flipY to make a rect drop instead.',
  section: 'Actions',
  tags: ['bounce', 'type', 'dy', 'flipY'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
