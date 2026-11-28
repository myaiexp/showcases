// g2 example: Zoom with the mouse wheel through the sliders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zoom with the mouse wheel through the sliders',
  summary:
    'Four years of Seattle highs with x and y sliders. sliderWheel turns the mouse wheel over the plot into slider moves, zooming both axes round the pointer; the full view sets the wheel sensitivity.',
  section: 'Interaction',
  tags: ['sliderWheel', 'wheelSensitivity', 'minRange', 'slider'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/sliderWheel.en.md',
    'repo/site/docs/manual/component/slider.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
