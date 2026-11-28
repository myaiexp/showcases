// g2 example: State: active and inactive
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "State: active and inactive",
  summary:
    'Hovering a bar styles it with the active state and the others with inactive. state sets the styles, and the elementHighlight interaction switches them.',
  section: "Core Concepts",
  tags: ['state', 'active', 'inactive', 'elementHighlight'],
  docs: [
    'repo/site/docs/manual/core/state.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
