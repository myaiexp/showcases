// billboard-js example: Keep Focus After Pointer Leaves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keep Focus After Pointer Leaves',
  summary:
    'interaction.onout false stops the tooltip and focus line from disappearing when the pointer leaves, so the last hovered point stays marked.',
  section: 'Interaction & Selection',
  tags: ['interaction.onout', 'tooltip.doNotHide'],
  docs: [
    'repo/src/config/Options/interaction/interaction.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
