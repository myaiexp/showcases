// textmode-js example: The export panel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The export panel',
  summary:
    'The plugin comes with a ready-made panel for every format. Show, hide or toggle it, move it, and change the settings it opens with; getDefaults() on the right lists what the panel will use.',
  section: 'Exporting',
  tags: ['exportOverlay', 'toggle', 'setPosition', 'setDefaults', 'getDefaults'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/ExportOverlayController.md',
    'repo/api/textmode.export.js/interfaces/ExportOverlayController/methods/setDefaults.md',
    'repo/api/textmode.export.js/interfaces/ExportOverlayController/methods/setPosition.md',
    'repo/api/textmode.export.js/type-aliases/ExportDefaults.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
