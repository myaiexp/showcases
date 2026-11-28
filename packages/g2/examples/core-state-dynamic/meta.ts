// g2 example: State styles from data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "State styles from data",
  summary:
    'State style values can be functions of the datum: the active bar turns red when it sold above 200 and blue below. The highlight steps through the bars on its own.',
  section: "Core Concepts",
  tags: ['state', 'active', 'inactive', 'elementHighlight', 'callback'],
  docs: [
    'repo/site/docs/manual/core/state.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
