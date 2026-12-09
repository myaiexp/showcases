// A small test volume made in code: a ball with a ripple, a bright shell and a dark core, as NIfTI bytes
import { DT, niftiBytes } from '../../shared/data.ts';

export function ballBytes(): Uint8Array<ArrayBuffer> {
  const n = 48;
  const img = new Uint8Array(n * n * n);
  for (let k = 0, p = 0; k < n; k++)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++, p++) {
        const r = Math.hypot(i - 23.5, j - 23.5, k - 23.5);
        const ripple = 0.5 + 0.5 * Math.sin(r * 0.9);
        img[p] = r < 8 ? 60 : r < 16 ? 120 + 50 * ripple : r < 20 ? 255 : 0;
      }
  return niftiBytes([n, n, n], [4, 4, 4], [4, 0, 0, -94, 0, 4, 0, -94, 0, 0, 4, -94, 0, 0, 0, 1], DT.UINT8, img);
}
