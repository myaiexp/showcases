// Text for readouts and captions: coordinate triples

/** `{x, y, z}` as "1.00 2.50 -3.00". Fixed decimals, so a live readout keeps its width. */
export function fmt(v: { x: number; y: number; z: number }, digits = 2): string {
  return `${v.x.toFixed(digits)} ${v.y.toFixed(digits)} ${v.z.toFixed(digits)}`;
}
