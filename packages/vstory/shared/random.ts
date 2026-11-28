// Seeded random numbers, so sample data is the same on every visit

/** mulberry32: a small fast PRNG; returns numbers in [0, 1). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** The docs' dashboard data: types A, B, C over twelve months, values 10..110. */
export function monthlyByType(seed = 7): { month: string; value: number; type: string }[] {
  const rand = seeded(seed);
  const out: { month: string; value: number; type: string }[] = [];
  for (const type of ['A', 'B', 'C']) {
    for (const month of MONTHS) out.push({ month, value: Math.round(rand() * 100 + 10), type });
  }
  return out;
}
