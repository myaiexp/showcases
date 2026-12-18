// The cartouche: the city's invented name, one chip per line and a note on the dashed line
import paper from 'paper';
import type { City } from './city.ts';
import { INK } from './names.ts';

export const legendSize = (compact: boolean): { w: number; h: number } => (compact ? { w: 140, h: 50 } : { w: 178, h: 74 });

function text(content: string, size: number, weight: string, color: string, at: paper.Point): paper.PointText {
  return new paper.PointText({ content, point: at, fontFamily: 'Inter', fontWeight: weight, fontSize: size, fillColor: new paper.Color(color) });
}

export function drawLegend(into: paper.Group, city: City, rect: paper.Rectangle, compact: boolean): void {
  const card = new paper.Path.Rectangle({
    rectangle: rect,
    radius: 9,
    fillColor: new paper.Color('#fffdf7'),
    strokeColor: new paper.Color('#cfc7b4'),
    strokeWidth: 1.2,
  });
  const name = text(city.name, compact ? 14 : 16, '800', INK, new paper.Point(rect.x + 12, rect.y + (compact ? 20 : 24)));
  into.addChildren([card, name]);
  if (!compact) into.addChild(text('METRO', 9, '700', '#7b8494', new paper.Point(name.bounds.right + 7, rect.y + 24)));
  let x = rect.x + 12 + 7;
  const y = rect.y + (compact ? 38 : 45);
  for (const line of city.lines.filter((l) => !l.building)) {
    into.addChild(new paper.Path.Circle({ center: new paper.Point(x, y), radius: 7, fillColor: new paper.Color(line.color) }));
    const n = text(line.chip, 9, '800', '#ffffff', new paper.Point(0, 0));
    n.justification = 'center';
    n.position = new paper.Point(x, y);
    into.addChild(n);
    x += 18;
  }
  const building = city.lines.find((l) => l.building);
  if (building && !compact) {
    const sy = rect.y + 63;
    into.addChild(
      new paper.Path.Line({
        from: new paper.Point(rect.x + 12, sy),
        to: new paper.Point(rect.x + 40, sy),
        strokeColor: new paper.Color(building.color),
        strokeWidth: 4,
        dashArray: [6, 4],
      }),
    );
    into.addChild(text('Under construction', 10, '500', '#5d6676', new paper.Point(rect.x + 48, sy + 3.5)));
  }
}
