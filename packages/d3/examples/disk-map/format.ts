// Disk Map: bytes in the SI units a disk utility shows (1.2 GB)
import * as d3 from 'd3';

const si = d3.format('.3~s');

/** 1.2e9 -> "1.2 GB", 950 -> "950 B", 12400000 -> "12.4 MB". */
export function bytes(n: number): string {
  const m = /^(-?[\d.]+)([kMGTP]?)$/.exec(si(Math.max(0, n)));
  return m ? `${m[1] ?? '0'} ${m[2] ?? ''}B` : '0 B';
}

/** What the breadcrumb and the centre call a folder: the root "~" reads as Home. */
export const labelOf = (name: string): string => (name === '~' ? 'Home' : name);
