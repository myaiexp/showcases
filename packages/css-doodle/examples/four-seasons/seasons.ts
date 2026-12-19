// Four seasons: palettes as CSS variables, the tree, ground and falling-petal doodle code, and geometry

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];

export const LABEL: Record<Season, { name: string; line: string }> = {
  spring: { name: 'Spring', line: 'blossom on the bough' },
  summer: { name: 'Summer', line: 'full leaf, long light' },
  autumn: { name: 'Autumn', line: 'the last leaves let go' },
  winter: { name: 'Winter', line: 'bare wood, a cap of snow' },
};

/** The season of a month (0 = January) in the northern hemisphere. */
export const seasonOfMonth = (month: number): Season =>
  month === 11 || month < 2 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn';

export const nextSeason = (s: Season): Season => SEASONS[(SEASONS.indexOf(s) + 1) % SEASONS.length]!;

/**
 * Every colour and amount the scene eases between. They are set as custom properties on the
 * stage root and read through var() by the sky, ground, tree and falling layers. A season
 * change only swaps these values: the cells stay put, so their CSS transitions play (a code
 * rewrite would rebuild the cells and nothing could ease).
 */
export const PALETTE: Record<Season, Record<string, string>> = {
  spring: {
    '--sky-top': '#bcdcdc', '--sky-low': '#fbe4d3', '--sun': '#fff2c0', '--sun-x': '78%', '--sun-y': '16%',
    '--hill-a': '#c5dcae', '--hill-b': '#a7cd98', '--ground': '#92c27f', '--paper': '#f6efe0',
    '--bark': '#5a3f33', '--twig': '#74513f',
    '--l1': '#ee8fac', '--l2': '#f6b6c8', '--l3': '#fbd9e1', '--ls': '0.95', '--lx': '1.15', '--lgap': '1', '--snow': '0',
    '--g1': '#6fae5e', '--g2': '#8cc873', '--g3': '#f4b7c9', '--gx': '1', '--gy': '1', '--gr': '18deg',
    '--p1': '#f7bccd', '--p2': '#fff0f0', '--pop': '0.95', '--pr': '80% 0 80% 0', '--ps': '1',
  },
  summer: {
    '--sky-top': '#79c0d6', '--sky-low': '#f3efc9', '--sun': '#ffe073', '--sun-x': '24%', '--sun-y': '8%',
    '--hill-a': '#8fc07a', '--hill-b': '#6ba865', '--ground': '#58964f', '--paper': '#f3ecd6',
    '--bark': '#4a3427', '--twig': '#5e4332',
    '--l1': '#3f8f4b', '--l2': '#62ab58', '--l3': '#2d7143', '--ls': '1.1', '--lx': '1', '--lgap': '1', '--snow': '0',
    '--g1': '#3f8040', '--g2': '#5aa04d', '--g3': '#7cbc62', '--gx': '1', '--gy': '1.1', '--gr': '14deg',
    '--p1': '#fff6bd', '--p2': '#ffe98a', '--pop': '0', '--pr': '50%', '--ps': '0.5',
  },
  autumn: {
    '--sky-top': '#e8b27e', '--sky-low': '#f8dcae', '--sun': '#f08a3c', '--sun-x': '70%', '--sun-y': '38%',
    '--hill-a': '#d9a266', '--hill-b': '#b9763f', '--ground': '#a6683a', '--paper': '#f3e3c4',
    '--bark': '#46302a', '--twig': '#5d3f33',
    '--l1': '#d7501f', '--l2': '#efa02a', '--l3': '#a8321f', '--ls': '0.95', '--lx': '1', '--lgap': '0', '--snow': '0',
    '--g1': '#cf5a24', '--g2': '#efa02a', '--g3': '#a8321f', '--gx': '1.1', '--gy': '0.8', '--gr': '170deg',
    '--p1': '#e0612a', '--p2': '#f0a82e', '--pop': '1', '--pr': '0 80% 0 80%', '--ps': '1.3',
  },
  winter: {
    '--sky-top': '#a5b6cc', '--sky-low': '#e7edf3', '--sun': '#f7f9fc', '--sun-x': '22%', '--sun-y': '14%',
    '--hill-a': '#dfe7f0', '--hill-b': '#c6d2e0', '--ground': '#f2f6fa', '--paper': '#eef0f2',
    '--bark': '#3d3842', '--twig': '#4d4650',
    '--l1': '#ffffff', '--l2': '#eef3f9', '--l3': '#dbe5f1', '--ls': '0', '--lx': '1', '--lgap': '0', '--snow': '1',
    '--g1': '#ffffff', '--g2': '#e3ebf5', '--g3': '#cfdbea', '--gx': '1.8', '--gy': '0.45', '--gr': '4deg',
    '--p1': '#ffffff', '--p2': '#f0f5fb', '--pop': '1', '--pr': '50%', '--ps': '0.55',
  },
};

/** Tree depth for a card and the full view: 2^D - 1 branch cells. */
export const depthFor = (preview: boolean): number => (preview ? 7 : 8);

/** The bough's sway: wind strength (degrees per level) times a wave that climbs the levels. */
const sway = (per: number): string =>
  `var(--wind) * ${per}deg * sin(@t(/640, +@i(*2.4), +@z(*.62)))`;

/** Rotation rules for the two children of a branch, leaning out by lo..hi degrees. */
const lean = (lo: number, hi: number): string =>
  `&:first-child { rotate: calc(@r(-${hi}deg, -${lo}deg) + ${sway(2.1)}); }
   &:last-child { rotate: calc(@r(${lo}deg, ${hi}deg) + ${sway(2.1)}); }`;

const LEAF = 'M12 0 C23 7 22 18 12 26 C2 18 1 7 12 0Z';

/** The tree: a `1x2xD` depth grid, trunk at @z(1), leaves at @z(D). */
export function treeCode(depth: number): string {
  const d = Math.max(3, Math.min(9, Math.round(depth)));
  return `
    @grid: 1x2x${d} / 100%;
    @size: 100%;
    position: absolute;
    bottom: 86%;
    left: 0;
    transform-origin: 50% 100%;
    border-radius: 45% 45% 20% 20% / 10% 10% 3% 3%;
    background: var(--twig);
    scale: @pn(.8, .77, .83, .79) @pn(.8, .77, .82, .78, .75);
    transition: background-color var(--t) ease, scale var(--t) ease, opacity var(--t) ease;

    ${lean(10, 34)}
    @z(2) { ${lean(6, 15)} scale: .66 .86; }
    @z(3) { ${lean(9, 22)} }
    @z(4) { ${lean(12, 28)} }
    &::after {
      content: '';
      position: absolute;
      left: -10%; right: -10%; top: -4%;
      height: 22%;
      border-radius: 50% 50% 30% 30%;
      background: #fff;
      opacity: var(--snow);
      transition: opacity var(--t) ease;
    }

    @z(1) {
      left: 45%;
      bottom: 0;
      width: 10%;
      height: 28%;
      scale: 1;
      rotate: 0deg;
      background: var(--bark);
      border-radius: 18% 18% 4% 4% / 6% 6% 2% 2%;
      &::after { display: none; }
    }
    @z(2, 3) { background: var(--bark); }
    @z(1, 2, 3, 4) { &::after { display: none; } }
    @z(${d - 1}, ${d - 2}, ${d - 3}, ${d - 4}) {
      &::before {
        content: '';
        position: absolute;
        left: -230%;
        bottom: 62%;
        width: 560%;
        height: 130%;
        clip-path: @shape(path: ${LEAF}; scale: .98);
        background: @p(var(--l1), var(--l2), var(--l3));
        opacity: @p(1, var(--lgap), var(--lgap));
        scale: calc(var(--ls) * var(--lx) * @r(.8, 1.1)) calc(var(--ls) * @r(.8, 1.2));
        transition: background-color var(--t) ease, scale var(--t) ease, opacity var(--t) ease;
      }
    }
    @z(${d}) {
      left: -230%;
      bottom: 62%;
      width: 560%;
      height: 130%;
      border-radius: 0;
      clip-path: @shape(path: ${LEAF}; scale: .98);
      background: @p(var(--l1), var(--l2), var(--l3));
      opacity: @p(1, var(--lgap), var(--lgap));
      scale: calc(var(--ls) * var(--lx) * @r(.8, 1.15)) calc(var(--ls) * @r(.8, 1.2));
      transition: background-color var(--t) ease, scale var(--t) ease, opacity var(--t) ease;
      &::after { display: none; }
    }
  `;
}

/** Grass blades, fallen leaves or snow drifts: one cell shape the season variables reshape. */
export function groundCode(count: number): string {
  return `
    @grid: ${count}x1 / 100%;
    @size: @r(16px, 30px) @r(20px, 38px);
    position: absolute;
    left: @r(2%, 98%);
    bottom: @r(0%, 70%);
    transform-origin: 50% 100%;
    clip-path: @shape(path: ${LEAF});
    background: @p(var(--g1), var(--g2), var(--g3));
    rotate: calc(@r(-1, 1) * var(--gr));
    scale: calc(var(--gx) * @r(.8, 1.2)) var(--gy);
    transition: background-color var(--t) ease, rotate var(--t) ease, scale var(--t) ease;
  `;
}

/** Drifting petals, leaves or snow: each cell is a full-height lane with one speck. */
export function dropsCode(count: number): string {
  return `
    @grid: ${count}x1 / 100%;
    @size: 100%;
    position: absolute;
    pointer-events: none;
    animation: fall @r(9s, 17s) linear infinite;
    animation-delay: @r(-17s, 0s);
    opacity: var(--pop);
    transition: opacity var(--t) ease;
    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: @r(4%, 96%);
      width: 16px;
      height: 16px;
      background: @p(var(--p1), var(--p2));
      border-radius: var(--pr);
      scale: var(--ps);
      transition: background-color var(--t) ease, border-radius var(--t) ease, scale var(--t) ease;
      animation: drift @r(2.4s, 4.2s) ease-in-out infinite alternate;
    }
    @keyframes fall {
      from { translate: 0 -8%; }
      to { translate: 0 104%; }
    }
    @keyframes drift {
      from { transform: translateX(-26px) rotate(-50deg); }
      to { transform: translateX(26px) rotate(60deg); }
    }
  `;
}

export interface TreeBox {
  left: number;
  bottom: number;
  size: number;
}

/** How far a grown tree reaches, in units of its square's side: x from the left edge, top from its base. */
export interface Extent {
  x0: number;
  x1: number;
  top: number;
}
export const DEFAULT_EXTENT: Extent = { x0: 0.2, x1: 0.8, top: 0.85 };

interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The reach of a set of branch rects inside the tree's square, plus a margin for the leaves. */
export function extentOf(rects: readonly Rect[], box: Rect, margin = 0.06): Extent {
  const w = box.right - box.left;
  const h = box.bottom - box.top;
  if (!rects.length || w <= 0 || h <= 0) return DEFAULT_EXTENT;
  let x0 = Infinity;
  let x1 = -Infinity;
  let top = -Infinity;
  for (const r of rects) {
    if (r.right - r.left <= 0 && r.bottom - r.top <= 0) continue;
    x0 = Math.min(x0, (r.left - box.left) / w);
    x1 = Math.max(x1, (r.right - box.left) / w);
    top = Math.max(top, (box.bottom - r.top) / h);
  }
  if (!Number.isFinite(x0)) return DEFAULT_EXTENT;
  return { x0: x0 - margin, x1: x1 + margin, top: top + margin };
}

/**
 * The square the tree grows in, sized so its crown (`ext`) fits the stage and centred on the crown,
 * with its trunk standing `base` px above the bottom edge and `pad` px kept free at the sides and top.
 */
export function treeBox(width: number, height: number, base: number, ext: Extent = DEFAULT_EXTENT, pad = 16): TreeBox {
  const reachX = Math.max(0.2, ext.x1 - ext.x0);
  const reachY = Math.max(0.2, ext.top);
  const size = Math.max(
    80,
    Math.min((width - 2 * pad) / reachX, (height - base - pad * 3.5) / reachY, width * 1.3),
  );
  return { left: width / 2 - ((ext.x0 + ext.x1) / 2) * size, bottom: base, size };
}

export const groundCount = (preview: boolean): number => (preview ? 34 : 70);
export const dropsCount = (preview: boolean): number => (preview ? 5 : 9);
