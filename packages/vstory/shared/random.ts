// Seeded random numbers, so sample data is the same on every visit
import { seeded } from '@/random.ts';

export { seeded };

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
