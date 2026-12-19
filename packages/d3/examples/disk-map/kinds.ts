// Disk Map: file kinds, the extension that decides each, and the dark-surface palette
import * as d3 from 'd3';

export const KINDS = ['images', 'video', 'audio', 'code', 'documents', 'archives', 'app data', 'other'] as const;
export type Kind = (typeof KINDS)[number];

const BY_EXT: Record<string, Kind> = {};
const GROUPS: [Kind, string][] = [
  ['images', 'jpg jpeg png heic dng webp gif svg'],
  ['video', 'mp4 mov mkv webm'],
  ['audio', 'mp3 flac m4a wav'],
  ['code', 'js ts mjs cjs json map css html py md tsx yml lock'],
  ['documents', 'pdf docx xlsx pptx txt csv epub'],
  ['archives', 'zip dmg iso gz tgz pkg whl'],
  ['app data', 'db sqlite plist log qcow2 emlx cache ldb idx pack'],
];
for (const [kind, exts] of GROUPS) for (const e of exts.split(' ')) BY_EXT[e] = kind;

/** The kind a file's extension puts it in; names with no extension are "other". */
export function kindOf(name: string): Kind {
  const i = name.lastIndexOf('.');
  return i <= 0 ? 'other' : (BY_EXT[name.slice(i + 1).toLowerCase()] ?? 'other');
}

export const KIND_COLORS = d3
  .scaleOrdinal<Kind, string>()
  .domain(KINDS)
  .range(['#f4a259', '#ef6f6c', '#b78cf2', '#3fc1b0', '#6ea8fe', '#e9d36a', '#8bd16f', '#98a2b3']);

const muted = new Map<Kind, string>();

/** Files take their kind's colour; folders the same hue, a little greyer and darker. */
export function colorOf(kind: Kind, folder: boolean): string {
  const base = KIND_COLORS(kind);
  if (!folder) return base;
  let c = muted.get(kind);
  if (!c) {
    const h = d3.hsl(base);
    h.s *= 0.6;
    h.l *= 0.74;
    c = h.formatHex();
    muted.set(kind, c);
  }
  return c;
}

const shaded = new Map<string, string>();

/**
 * A kind's colour varied a little so a one-kind folder still reads: lighter the further out the ring (`rel`),
 * and a few percent either way by the path, so neighbours differ. The hue stays the kind's.
 */
export function shadeOf(kind: Kind, folder: boolean, rel: number, path: string): string {
  let h = 0;
  for (let i = 0; i < path.length; i++) h = (h * 31 + path.charCodeAt(i)) >>> 0;
  const jitter = ((h % 7) - 3) * 0.012;
  const key = `${kind}|${folder}|${rel}|${jitter}`;
  let c = shaded.get(key);
  if (!c) {
    const col = d3.hsl(colorOf(kind, folder));
    col.l = Math.min(0.9, Math.max(0.2, col.l + (Math.min(rel, 4) - 1) * 0.055 + jitter));
    c = col.formatHex();
    shaded.set(key, c);
  }
  return c;
}
