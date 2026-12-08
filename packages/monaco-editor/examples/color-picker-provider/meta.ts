// monaco-editor example: A colour provider and picker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A colour provider and picker',
  summary: 'A colour provider finds #rrggbb values, so each gets a swatch and a picker that writes the new colour back into the text.',
  section: 'Language providers',
  tags: ['monaco.languages.registerColorProvider', 'DocumentColorProvider', 'IColorInformation', 'IColorPresentation', 'colorDecorators'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
