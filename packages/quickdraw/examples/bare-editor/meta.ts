// quickdraw example: Bare Editor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bare Editor',
  summary:
    'The engine class on its own: new Editor({ container }) gives a working board with every tool and shortcut but no toolbar and no corner mark. The readout notes what createQuickdraw adds on top, such as the data-qd-theme attribute.',
  section: 'Engine exports',
  tags: ['Editor', 'createQuickdraw', 'setTool', 'data-qd-theme', 'hideUi'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/index.js', 'repo/packages/core/src/editor.js', 'repo/apps/docs/content/watermark.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
