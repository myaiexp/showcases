// g2 example: Click bars to select them
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Click bars to select them',
  summary:
    'Clicking bars selects them: selected bars turn gold and the rest fade through the unselected state. The full view logs the element:select events and toggles single-select mode.',
  section: 'Interaction',
  tags: ['elementSelect', 'single', 'state.selected', 'element:select', 'element:unselect'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementSelect.en.md',
    'repo/site/docs/manual/core/interaction/overview.en.md',
    'repo/site/docs/manual/core/state.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
