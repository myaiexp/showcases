// stack: the pure rules of a drop, judged in tower units
export type Axis = 'x' | 'z';

export interface Slab {
  x: number;
  z: number;
  w: number;
  d: number;
}

export type Verdict =
  | { kind: 'miss' }
  | { kind: 'perfect' }
  | { kind: 'cut'; kept: Slab; cut: Slab };

const SIZE = { x: 'w', z: 'd' } as const;

/** Judge a block landed `off` units away from the top block's centre along `axis`. */
export function judge(top: Slab, axis: Axis, off: number, tolerance: number): Verdict {
  const size = top[SIZE[axis]];
  const gap = Math.abs(off);
  if (gap <= tolerance) return { kind: 'perfect' };
  const overlap = size - gap;
  if (overlap <= 0.04) return { kind: 'miss' };

  const side = Math.sign(off);
  const kept: Slab = { ...top, [axis]: top[axis] + off / 2, [SIZE[axis]]: overlap };
  const cut: Slab = { ...top, [axis]: top[axis] + side * (size / 2 + gap / 2), [SIZE[axis]]: gap };
  return { kind: 'cut', kept, cut };
}

export const sizeKey = (axis: Axis): 'w' | 'd' => SIZE[axis];
