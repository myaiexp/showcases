// The sheet around the chart: parchment, sea, rhumb lines, neatline, cartouche and scale bar
import paper from 'paper';
import { DEEP, INK, PAPER, PAPER_EDGE } from './palette.ts';
import { LEAGUE } from './route.ts';
import type { Compass } from './compass.ts';

/** Parchment ground and the open sea inside the neatline, painted in code. */
export function paintSheet(into: paper.Group, bounds: paper.Rectangle, margin: number): paper.Rectangle {
  into.removeChildren();
  const sheet = new paper.Path.Rectangle({ rectangle: bounds });
  sheet.fillColor = new paper.Color({
    gradient: { stops: [PAPER, PAPER, PAPER_EDGE], radial: true },
    origin: bounds.center,
    destination: bounds.center.add(new paper.Point(bounds.width * 0.62, bounds.height * 0.62)),
  });
  into.addChild(sheet);
  const sea = bounds.expand(-margin * 2);
  const water = new paper.Path.Rectangle({ rectangle: sea });
  water.fillColor = new paper.Color(DEEP);
  into.addChild(water);
  return sea;
}

/** Rhumb lines fanning from the compass, clipped to the sea, and the double neatline. */
export function paintFrame(into: paper.Group, bounds: paper.Rectangle, sea: paper.Rectangle, from: paper.Point, px: number): void {
  const lines = new paper.Group({ insert: false });
  lines.addChild(new paper.Path.Rectangle({ rectangle: sea }));
  for (let i = 0; i < 16; i++) {
    const line = new paper.Path.Line({ from, to: from.add(new paper.Point(0, -2200)) });
    line.rotate(i * 22.5, from);
    line.strokeColor = new paper.Color(PAPER);
    line.strokeColor.alpha = 0.26;
    line.strokeWidth = 0.9 * px;
    lines.addChild(line);
  }
  lines.clipped = true;
  into.addChild(lines);
  const outer = new paper.Path.Rectangle({ rectangle: bounds.expand(-px * 5), strokeColor: new paper.Color(INK), strokeWidth: 1.4 * px });
  const inner = new paper.Path.Rectangle({ rectangle: sea, strokeColor: new paper.Color(INK), strokeWidth: 0.7 * px });
  into.addChild(outer);
  into.addChild(inner);
}

function small(content: string, at: paper.Point, px: number, size: number, justification = 'left'): paper.PointText {
  const t = new paper.PointText({ point: at, content, justification });
  t.fontFamily = 'Inter';
  t.fontWeight = 600;
  t.fontSize = size * px;
  t.fillColor = new paper.Color(INK);
  return t;
}

/** Title block and scale bar, sized in screen pixels (`px` is project units per pixel). */
export function paintCartouche(into: paper.Group, sea: paper.Rectangle, px: number, title: string, wide: boolean): void {
  const pad = 9 * px;
  const leagues = wide ? 8 : 4;
  const barLen = LEAGUE * leagues;
  const width = Math.max(barLen + pad * 2, 150 * px);
  const height = 62 * px;
  const origin = new paper.Point(sea.left + 10 * px, sea.bottom - 10 * px - height);
  const frame = new paper.Path.Rectangle({ point: origin, size: new paper.Size(width, height), radius: 3 * px });
  frame.fillColor = new paper.Color(PAPER);
  frame.fillColor.alpha = 0.92;
  frame.strokeColor = new paper.Color(INK);
  frame.strokeWidth = 1 * px;
  into.addChild(frame);
  const head = new paper.PointText({ point: origin.add(new paper.Point(pad, 21 * px)), content: title });
  head.fontFamily = 'Lora';
  head.fontStyle = 'italic';
  head.fontSize = 17 * px;
  head.fillColor = new paper.Color(INK);
  into.addChild(head);
  into.addChild(small('SOUNDINGS IN FATHOMS', origin.add(new paper.Point(pad, 33 * px)), px, 8));
  // The scale bar: alternate ink and paper segments of two leagues each.
  const y = origin.y + 44 * px;
  const x0 = origin.x + pad;
  const seg = barLen / (leagues / 2);
  for (let i = 0; i < leagues / 2; i++) {
    const cell = new paper.Path.Rectangle({ point: new paper.Point(x0 + i * seg, y), size: new paper.Size(seg, 4 * px) });
    cell.fillColor = new paper.Color(i % 2 ? PAPER : INK);
    cell.strokeColor = new paper.Color(INK);
    cell.strokeWidth = 0.8 * px;
    into.addChild(cell);
  }
  into.addChild(small('0', new paper.Point(x0, y + 13 * px), px, 8, 'center'));
  into.addChild(small(`${leagues} leagues`, new paper.Point(x0 + barLen, y + 13 * px), px, 8, 'center'));
}

/** Puts the compass in the sea's lower right corner, at a readable size. */
export function placeCompass(compass: Compass, sea: paper.Rectangle, px: number): paper.Point {
  const k = Math.max(0.8, (30 * px) / 66);
  const radius = 66 * k;
  compass.group.scaling = new paper.Point(k, k);
  const at = new paper.Point(sea.right - radius - 8 * px, sea.bottom - radius - 8 * px);
  compass.group.position = at;
  return at;
}
