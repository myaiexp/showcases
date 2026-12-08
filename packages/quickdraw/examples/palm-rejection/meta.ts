// quickdraw example: Palm Rejection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Palm Rejection',
  summary:
    'The first stylus stroke arms editor.penMode. From then on a lone finger draws nothing, two fingers still pan and zoom, and setPenMode(false) lets fingers draw again. A scripted touch and pen replay all of it through the real input handlers.',
  section: 'Headless & custom UI',
  tags: ['penMode', 'setPenMode', "editor.on('penmode')", 'pointerType'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
