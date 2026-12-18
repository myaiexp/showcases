// Draws a city on the canvas: river, lines, stations and labels, plus lookups the route code needs
import paper from 'paper';
import type { City } from './city.ts';
import { capsule, drawLine, hollowStop, lineWidth, px, tick, type Frame } from './draw.ts';
import { labelHalo, labelText, placeLabels, type LabelJob } from './labels.ts';
import { drawLegend } from './legend.ts';
import { WATER } from './names.ts';

export interface Scene {
  city: City;
  frame: Frame;
  /** Station centres in pixels, by station id. */
  pos: paper.Point[];
  /** Per line: the coloured centre path (casing, chips and all in `lineGroups`). */
  centres: paper.Path[];
  lineGroups: paper.Group[];
  /** Marker and label of each station. */
  stationGroups: paper.Group[];
  /** Per line: station id to offset along the centre path. */
  offsets: Map<number, number>[];
}

export interface Layers {
  ground: paper.Group;
  map: paper.Group;
  top: paper.Group;
}

/** A soft river band that wanders across the whole canvas, behind everything. */
function drawRiver(into: paper.Group, city: City, area: paper.Rectangle, cell: number): void {
  const { vertical, at } = city.river;
  const path = new paper.Path();
  const span = vertical ? area.height : area.width;
  at.forEach((f, i) => {
    const along = -cell + ((span + 2 * cell) * i) / (at.length - 1);
    const across = (vertical ? area.width : area.height) * f;
    path.add(vertical ? new paper.Point(area.x + across, area.y + along) : new paper.Point(area.x + along, area.y + across));
  });
  path.smooth({ type: 'continuous' });
  path.set({ strokeColor: new paper.Color(WATER), strokeWidth: cell * 1.15, strokeCap: 'round' });
  const shine = path.clone({ insert: false });
  shine.set({ strokeColor: new paper.Color('#dcecf4'), strokeWidth: cell * 0.55 });
  into.addChildren([path, shine]);
}

export function buildScene(layers: Layers, city: City, frame: Frame, area: paper.Rectangle, legend: paper.Rectangle, compact: boolean): Scene {
  const w = lineWidth(frame);
  drawRiver(layers.ground, city, area, frame.cell);

  const lineLayer = new paper.Group();
  const stationLayer = new paper.Group();
  layers.map.addChildren([lineLayer, stationLayer]);

  const n = city.lines.length;
  const centres: paper.Path[] = new Array(n);
  const lineGroups: paper.Group[] = new Array(n);
  const polylines: paper.Point[][] = new Array(n);
  // The line under construction goes beneath the others.
  for (const line of [...city.lines].sort((a, b) => Number(b.building) - Number(a.building))) {
    const d = drawLine(line, frame);
    centres[line.id] = d.centre;
    lineGroups[line.id] = d.group;
    polylines[line.id] = d.pts;
    lineLayer.addChild(d.group);
  }

  const pos = city.stations.map((s) => px(frame, s.node));
  const offsets = city.lines.map(() => new Map<number, number>());
  const stationGroups: paper.Group[] = [];
  const jobs: LabelJob[] = [];
  const size = Math.min(13, Math.max(10, frame.cell * 0.26));

  for (const st of city.stations) {
    const locs = st.lines.map((l) => centres[l]!.getNearestLocation(pos[st.id]!));
    st.lines.forEach((l, i) => offsets[l]!.set(st.id, locs[i]!.offset));
    const first = locs[0]!;
    const mark = st.lines.length > 1 ? capsule(pos[st.id]!, first.tangent.angle, st.lines.length, w) : tick(first.point, first.tangent, w);
    const text = labelText(st.name, size, st.major);
    const halo = st.major ? labelHalo(text) : undefined;
    const group = new paper.Group(halo ? [mark, halo, text] : [mark, text]);
    stationGroups[st.id] = group;
    stationLayer.addChild(group);
    jobs.push({
      at: pos[st.id]!,
      tangents: locs.map((l) => l.tangent.normalize()),
      text,
      halo,
      gap: st.lines.length > 1 ? w * 0.5 * st.lines.length + w * 0.85 + 7 : w / 2 + 8,
      major: st.major,
    });
  }
  for (const line of city.lines) {
    if (!line.building) continue;
    for (const h of line.hollow) stationLayer.addChild(hollowStop(px(frame, h), w));
  }

  const hollows = city.lines.flatMap((l) => l.hollow.map((h) => new paper.Rectangle(px(frame, h).subtract(8), new paper.Size(16, 16))));
  const markers = city.stations.map((s) => new paper.Rectangle(pos[s.id]!.subtract(9), new paper.Size(18, 18)));
  const order = jobs.map((_, i) => i).sort((a, b) => Number(jobs[b]!.major) - Number(jobs[a]!.major) || Number(city.stations[b]!.lines.length) - city.stations[a]!.lines.length);
  placeLabels(
    order.map((i) => jobs[i]!),
    { lines: polylines, reach: w / 2 + 3, boxes: [legend.expand(4), ...markers, ...hollows], area },
  );

  drawLegend(layers.top, city, legend, compact);
  return { city, frame, pos, centres, lineGroups, stationGroups, offsets };
}
