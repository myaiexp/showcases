// quickdraw example: Style Panel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Panel',
  summary:
    'Four selects of our own call setStyle for color, size, dash and fill, and currentStyles() fills the readout. With shapes selected the calls restyle them; with nothing selected they set the pen for the next stroke.',
  section: 'Headless & custom UI',
  tags: ['setStyle', 'currentStyles', "editor.on('styles')", 'hideUi'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
