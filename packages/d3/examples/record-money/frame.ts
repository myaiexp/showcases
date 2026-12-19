// What every chart part is given on a redraw: the layout, scales, view, and whether to animate
import * as d3 from 'd3';
import type { Layout } from './layout.ts';
import type { Mode, View } from './story.ts';

export const DURATION = 900;

export interface Frame {
  layout: Layout;
  x: d3.ScaleTime<number, number>;
  y: d3.ScaleLinear<number, number>;
  view: View;
  mode: Mode;
  /** The years on screen. */
  domain: [Date, Date];
  animate: boolean;
}

/**
 * The selection itself, or a named 'view' transition of it. A newer 'view' transition on an
 * element drops an older one, so nothing is tracked; the stage interrupts the rest on unmount.
 * Returned typed as a selection: transitions answer attr, style and call the same way.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function motion<T extends d3.BaseType, D>(sel: d3.Selection<T, D, any, any>, animate: boolean): d3.Selection<T, D, any, any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return animate ? (sel.transition('view').duration(DURATION).ease(d3.easeCubicInOut) as unknown as d3.Selection<T, D, any, any>) : sel;
}
