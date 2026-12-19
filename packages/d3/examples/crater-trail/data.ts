// Authored copy and the three preset routes
import * as d3 from 'd3';
import type { Route } from './route.ts';
import { gradeAt, profileAt, type Pt } from './terrain.ts';

export interface Preset {
  id: string;
  label: string;
  points: Pt[];
}

/** A loop around the crater bowl, over the highest ground of the rim. */
const RIM: Pt[] = [
  [29, 16],
  [34, 20],
  [36, 26],
  [37, 31],
  [35, 36],
  [29, 37],
  [22, 36],
  [18, 29],
  [19, 22],
  [23, 17],
  [29, 16],
].map(([x, y]) => ({ x: x as number, y: y as number }));

/** Up the south-west flank in one go: two waypoints, so a straight line and a steep one. */
const STRAIGHT: Pt[] = [
  { x: 16, y: 51 },
  { x: 19, y: 31 },
];

/** From the foot of the cone, round and round, toward the summit ridge. */
const SPIRAL: Pt[] = d3.range(10).map((i) => {
  const t = i / 9;
  const angle = -2.2 + t * Math.PI * 3.1;
  const r = 27 - t * 17;
  return { x: 26 + r * Math.cos(angle), y: 27 + r * 0.9 * Math.sin(angle) };
});

export const PRESETS: Preset[] = [
  { id: 'rim', label: 'Crater rim', points: RIM },
  { id: 'up', label: 'Straight up', points: STRAIGHT },
  { id: 'spiral', label: 'Gentle spiral', points: SPIRAL },
];

export const TITLE = 'Crater Trail';
export const SUBTITLE = 'Maunga Whau, Auckland';
/** The honest caveat, shown wherever there is room. */
export const NOTE = 'Heights come from the survey grid; its cells are taken as 10 m apart, an approximation.';
export const NOTE_SHORT = 'Cells taken as 10 m, approximately';
/** Wide panel only: how to edit the route once it exists. */
export const TIP = 'Tap the map to add a waypoint. Drag one to reshape the route, tap one to remove it. Hold ctrl and scroll, or use the zoom buttons, to look closer.';
export const HINT = 'Tap the map to add waypoints';

const km = d3.format('.2f');
const whole = d3.format(',.0f');

/** Distance as metres below a kilometre, kilometres above. */
export function formatDistance(m: number): string {
  return m < 1000 ? `${whole(m)} m` : `${km(m / 1000)} km`;
}

/** The panel's paragraph: what to do first, then what the route is. */
export function describe(route: Route): string {
  const n = route.points.length;
  if (n === 0) return 'Tap the map to drop waypoints, or start from a preset. The route bends smoothly through them and the profile below counts every metre climbed.';
  const { stats, time } = route.derived;
  if (!stats) return 'One waypoint down. Add another and the route appears, with its profile and walking time.';
  return `${n} waypoints, ${formatDistance(stats.distance)}. You climb ${whole(stats.ascent)} m and come down ${whole(stats.descent)} m. Naismith's rule, an hour for every 5 km plus an hour for every 600 m of climbing, makes it ${time} on foot.`;
}

/** The panel's second line: where the walker is, or how to move it. */
export function describeProbe(route: Route): string {
  const { profile, stats } = route.derived;
  if (!stats) return '';
  if (route.cursor === null) return 'Slide along the profile to put a walker on the map.';
  const at = profileAt(profile, route.cursor);
  if (!at) return '';
  const grade = gradeAt(profile, route.cursor);
  const slope = Math.abs(grade) < 1 ? 'on the level' : `${grade > 0 ? 'climbing' : 'descending'} at ${whole(Math.abs(grade))}%`;
  return `${formatDistance(at.d)} in, ${whole(at.z)} m up, ${slope}.`;
}
