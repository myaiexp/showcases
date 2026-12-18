// paper-js showcase: Transit map
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Transit map',
  summary:
    'A seeded metro diagram of an invented city: octilinear lines with rounded corners, white casings, interchange capsules and a river behind. Tap two stations and the route lights up while a train rides it, changing lines where it must.',
  tags: ['arcTowards', 'unite', 'Path', 'PointText', 'Tool', 'getPointAt', 'getTangentAt', 'dashArray', 'Tween', 'Group#buffered', 'Shape', 'smooth'],
  docs: [
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/content/08-Reference/Group/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/PointText/class.txt',
    'repo/content/08-Reference/Shape/class.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/ToolEvent/class.txt',
    'repo/content/08-Reference/Tween/class.txt',
    'repo/content/08-Reference/CurveLocation/class.txt',
    'repo/content/08-Reference/Style/class.txt',
  ],
  added: '2026-12-19',
});
