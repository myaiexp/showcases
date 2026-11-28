// g2 example: Sliders that filter both axes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sliders that filter both axes',
  summary:
    'An Apple share price line with an x slider below and a y slider at the side. Dragging a slider filters the data to its window; values sets the starting window. Cards slide a one-year window with sliderX:filter.',
  section: 'Interaction',
  tags: ['slider', 'sliderFilter', 'values', 'sliderX:filter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/sliderFilter.en.md',
    'repo/site/docs/manual/component/slider.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
