// Record Crate: sleeve artwork, one generated SVG per record, laid out by genre and styled from its seed
import { seeded } from '@/random.ts';
import { RECORDS, type RecordInfo } from './data.ts';
import { PALETTES, esc, type Painter, type Pal } from './art-kit.ts';
import { electronic, jazz, soul } from './art-paint.ts';
import { ambient, folk, rock } from './art-paint2.ts';

const PAINTERS: Record<string, Painter> = { Jazz: jazz, Soul: soul, Electronic: electronic, Rock: rock, Folk: folk, Ambient: ambient };

let uid = 0;

/** A record's place among its genre's records picks its layout and palette, so no two share either. */
function look(r: RecordInfo): { v: number; pal: Pal } {
  const v = RECORDS.filter((x) => x.genre === r.genre).indexOf(r) % 3;
  const set = PALETTES[r.genre] ?? PALETTES.Jazz!;
  return { v, pal: set[(v + (r.seed % 2)) % set.length]! };
}

/** The sleeve for a record: an `<svg>` element sized by its container. */
export function coverSvg(r: RecordInfo): string {
  const { v, pal } = look(r);
  const id = `rc${++uid}`;
  const { defs, body } = (PAINTERS[r.genre] ?? jazz)(r, pal, seeded(r.seed * 7919), id, v);
  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(r.title)} by ${esc(r.artist)}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}

/** The label colours printed on the vinyl: [ground, ink]. */
export function labelColors(r: RecordInfo): [string, string] {
  const { pal } = look(r);
  return [pal[1], pal[0]];
}
