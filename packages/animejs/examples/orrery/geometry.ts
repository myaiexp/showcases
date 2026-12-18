// Orrery geometry: path strings for gears, ellipses and engraved tick rings
const f = (n: number): string => n.toFixed(2);
const polar = (r: number, a: number): string => `${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}`;

/** A spur gear at module 1 (pitch radius = teeth / 2) with five spoke windows cut out. */
export function gearPath(teeth: number): string {
  const pitch = teeth / 2;
  const tip = pitch + 1;
  const root = pitch - 1.3;
  const step = (Math.PI * 2) / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const corners = [polar(root, a - 0.5 * step), polar(tip, a - 0.2 * step), polar(tip, a + 0.2 * step), polar(root, a + 0.5 * step)];
    d += (i === 0 ? 'M' : 'L') + corners.join('L');
  }
  d += 'Z';
  // Spoke windows: annular sectors between the hub and the rim
  const inner = pitch * 0.28;
  const outer = pitch * 0.74;
  for (let k = 0; k < 5; k++) {
    const a0 = (k / 5) * Math.PI * 2 + 0.12;
    const a1 = ((k + 1) / 5) * Math.PI * 2 - 0.12;
    d += `M${polar(inner, a0)}L${polar(outer, a0)}A${f(outer)} ${f(outer)} 0 0 1 ${polar(outer, a1)}L${polar(inner, a1)}A${f(inner)} ${f(inner)} 0 0 0 ${polar(inner, a0)}Z`;
  }
  return d;
}

/** An orbit ellipse with its sun at one focus (the origin), starting at perihelion and running clockwise. */
export function orbitPath(a: number, e: number, grow = 0): string {
  const rx = a + grow;
  const ry = (a + grow) * Math.sqrt(1 - e * e);
  const cx = -a * e;
  return `M${f(cx + rx)} 0A${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} 0A${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} 0Z`;
}

/** A circle path around the origin, the moon's orbit. */
export function circlePath(r: number): string {
  return `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;
}

/** Engraved ticks around a ring: long every `every`, short between. */
export function tickRing(r: number, count: number, every: number, long: number, short: number): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const len = i % every === 0 ? long : short;
    d += `M${polar(r, a)}L${polar(r - len, a)}`;
  }
  return d;
}
