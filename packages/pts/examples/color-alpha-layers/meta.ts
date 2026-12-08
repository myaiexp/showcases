// pts example: Color Alpha Layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Alpha Layers',
  summary:
    'Orbiting translucent discs use Color.alpha and the rgba string for fills; a toggle switches the canvas compositing to lighter so the light adds up.',
  section: 'Color',
  tags: ['Color.alpha', 'Color.rgba', 'CanvasForm.composite'],
  docs: ['repo/docs.md', 'repo/src/Color.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
