// blockly example: Angle Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Angle Field Plugin',
  summary:
    'Two angle pickers from @blockly/field-angle: a protractor starting at the right and a compass starting at the top, with custom ticks, a minimum and a maximum. The block reports the heading.',
  section: 'Field Plugins',
  tags: ['registerFieldAngle', 'FieldAngle', 'Mode.COMPASS', 'Mode.PROTRACTOR', 'clockwise', 'offset', 'minorTick', 'majorTick', 'displayMin'],
  docs: [
    'repo/packages/plugins/field-angle/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
