// Shared view helpers: how an update moves (snap, drag or scripted play)
import * as d3 from 'd3';

/** `snap` sets values at once, `drag` follows a pointer, `play` is a scripted change. */
export type Motion = 'snap' | 'drag' | 'play';

export type G = d3.Selection<SVGGElement, undefined, null, undefined>;

/** The selection itself, or a named transition of it when `animate`: both take the same `.attr` calls. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function tween<T extends d3.Selection<any, any, any, any>>(sel: T, animate: boolean, name = 'move', ms = 600): T {
  if (!animate) {
    sel.interrupt(name);
    return sel;
  }
  return sel.transition(name).duration(ms).ease(d3.easeCubicOut) as unknown as T;
}
