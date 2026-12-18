// paper-js showcase: Guilloché note
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Guilloché note',
  summary:
    'An invented banknote engraved in code: rosettes of interlaced hypotrochoids, a woven border band, hatched denomination numerals built from digit skeletons, and microtext on a path. Turn the rosettes by dragging, change the curves and inks in the plate panel, and export the note as SVG.',
  tags: ['Path', 'Segment', 'strokeProfile', 'outline', 'unite', 'PatternDefinition', 'PathText', 'PointText', 'CompoundPath', 'Group#buffered', 'blendMode', 'Tool', 'exportSVG'],
  docs: [
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/content/08-Reference/Segment/class.txt',
    'repo/content/08-Reference/StrokeProfileStop/class.txt',
    'repo/content/08-Reference/CompoundPath/class.txt',
    'repo/content/08-Reference/PatternDefinition/class.txt',
    'repo/content/08-Reference/Color/class.txt',
    'repo/content/08-Reference/PathText/class.txt',
    'repo/content/08-Reference/PointText/class.txt',
    'repo/content/08-Reference/Group/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/ToolEvent/class.txt',
  ],
  added: '2026-12-19',
});
