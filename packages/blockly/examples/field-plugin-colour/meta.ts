// blockly example: Colour Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour Field Plugin',
  summary:
    'The colour field from @blockly/field-colour with a custom palette: six swatches with titles in three columns. The generator quotes the hex value.',
  section: 'Field Plugins',
  tags: ['registerFieldColour', 'field_colour', 'colourOptions', 'colourTitles', 'columns'],
  docs: [
    'repo/packages/plugins/field-colour/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
