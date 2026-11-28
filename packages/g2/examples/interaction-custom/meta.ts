// g2 example: A custom interaction registered by name
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A custom interaction registered by name",
  summary:
    'A custom interaction registered with register(\'interaction.…\'): it finds the plot and its elements by class name, outlines the element under the pointer, and returns a cleanup.',
  section: "Interaction",
  tags: ['register', 'PLOT_CLASS_NAME', 'ELEMENT_CLASS_NAME', 'custom interaction'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
