// g2 example: State: selected and unselected
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "State: selected and unselected",
  summary:
    'Clicking a bar styles it with the selected state and the others with unselected. state defines the styles; the elementSelect interaction applies them.',
  section: "Core Concepts",
  tags: ['state', 'selected', 'unselected', 'elementSelect'],
  docs: [
    'repo/site/docs/manual/core/state.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
