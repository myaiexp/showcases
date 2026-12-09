// blockly example: Date Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Date Field Plugin',
  summary:
    'FieldDate from @blockly/field-date: click to pick a day on a calendar. The value is a yyyy-mm-dd string, and the generator turns it into a Date and the number of days until then.',
  section: 'Field Plugins',
  tags: ['FieldDate', 'field_date', 'date'],
  docs: [
    'repo/packages/plugins/field-date/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
