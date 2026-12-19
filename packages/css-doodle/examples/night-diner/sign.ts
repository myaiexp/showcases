// Night diner: the neon sign as one @svg, built from the lit state
import { ARROW_BULBS, ARROW_BULBS_AT, BOARD, GRPS, GROUP_DEFS, type Grp, type Tube } from './glyphs.ts';
import type { Layout, Lit } from './layout.ts';

export interface SignOptions {
  /** Draw every tube stroke by stroke from nothing (the power-up). */
  boot: boolean;
  /** The pavement's copy: no hit areas, no blur filters, laid upside down. */
  reflect: boolean;
}

const s = (n: number): string => `${(Math.round(n * 100) / 100).toString()}s`;

/** The faulty tube's opacity: mostly full, with dips and half-lights picked by @r. Same picks in both copies. */
export function flickerValues(): string {
  const dip = '@r(0, .16)';
  const half = '@r(.35, .75)';
  const steps = [1, 1, 1, dip, 1, half, dip, 1, 1, 1, 1, dip, half, 1, dip, 1, 1, 1, 1, half, 1, 1, dip, 1];
  return steps.join('; ');
}

/** `filter` for a coloured group: a tight and a wide blur laid under the sharp tube. */
const GLOW = `@svg-filter(
  region: 45%;
  feGaussianBlur { in: SourceGraphic; stdDeviation: 3; result: wide }
  feGaussianBlur { in: SourceGraphic; stdDeviation: 1; result: tight }
  feMerge { feMergeNode { in: wide } feMergeNode { in: wide } feMergeNode { in: tight } feMergeNode { in: SourceGraphic } }
)`;

function stroke(t: Tube, color: string, width: number, o: SignOptions, extra = ''): string {
  let draw = '';
  // Hidden until its turn: a round cap would leave a dot at the end of a stroke that has not begun.
  const reveal = `opacity: 0; animate opacity: 1 / .02s ${s(t.at)} forwards;`;
  if (t.steam) {
    draw = `stroke-dashoffset: 10; ${o.boot ? reveal : ''} draw: ${s(t.dur)} ${s(o.boot ? t.at : t.at - 1.6)} infinite;`;
  } else if (o.boot) {
    draw = `stroke-dashoffset: 10; ${reveal} draw: ${s(t.dur)} ${s(t.at)} forwards;`;
  }
  return `path { d: ${t.d}; fill: none; stroke: ${color}; stroke-width: ${width}; stroke-linecap: round; stroke-linejoin: round; ${extra} ${draw} }`;
}

function lit(g: Grp, tubes: Tube[], o: SignOptions): string {
  const def = GROUP_DEFS[g];
  const layer = (set: Tube[]): string => {
    const core = set.map((t) => stroke(t, def.color, t.w, o)).join('\n');
    const hot = set.map((t) => stroke(t, def.hot, t.w * 0.42, o)).join('\n');
    return `g.fil { ${o.reflect ? '' : `filter: ${GLOW};`} ${core} }\n${hot}`;
  };
  const steady = tubes.filter((t) => !t.flaky);
  const flaky = tubes.filter((t) => t.flaky);
  const bulbs = g === 'arrow' ? bulbCode(o) : '';
  const faulty = flaky.length
    ? `g.flk { animate opacity: ${flickerValues()} / @r(4.2, 6.4)s discrete infinite; ${layer(flaky)} }`
    : '';
  return `g.lit { ${layer(steady)}\n${faulty}\n${bulbs} }`;
}

/** Twelve bulbs inside the arrow, lighting in turn: each one's `animate` starts a little later. */
function bulbCode(o: SignOptions): string {
  const base = o.boot ? ARROW_BULBS_AT : 0;
  return ARROW_BULBS.map((b, i) => {
    const at = s(base + i * 0.1);
    return `circle { cx: ${b.x}; cy: ${b.y}; r: 1.05; fill: #fff1b8; ${o.boot ? 'opacity: 0;' : ''}
      animate opacity: .12; 1; 1; .12; .12; .12 / 1.4s ${at} infinite; }
    circle { cx: ${b.x}; cy: ${b.y}; r: 2.6; fill: url(#bulbglow); ${o.boot ? 'opacity: 0;' : ''}
      animate opacity: 0; .8; .8; 0; 0; 0 / 1.4s ${at} infinite; }`;
  }).join('\n');
}

function group(g: Grp, on: boolean, o: SignOptions): string {
  const def = GROUP_DEFS[g];
  const glass = def.tubes.map((t) => stroke({ ...t, steam: false }, def.glass, t.w * 1.2, { boot: false, reflect: o.reflect }));
  const dark = g === 'arrow' ? ARROW_BULBS.map((b) => `circle { cx: ${b.x}; cy: ${b.y}; r: 1.05; fill: #3b3524 }`) : [];
  const glassCode = def.tubes
    .map((t, i) => (t.steam ? '' : glass[i]))
    .concat(dark)
    .join('\n');
  return `g.gp-${g}${on ? '' : '.off'} {\n${glassCode}\n${lit(g, def.tubes, o)}\n}`;
}

/** The whole sign: board, four tube groups, and (unless it is the reflection) a hit area per group. */
export function signCode(lay: Layout, state: Lit, o: SignOptions): string {
  const { w, h, k, sx, sy, horizon, pave } = lay;
  const view = o.reflect ? `0 ${horizon} ${w} ${pave}` : `0 0 ${w} ${h}`;
  const flip = o.reflect ? `translate(0 ${2 * horizon}) scale(1 -1) ` : '';
  const hits = o.reflect
    ? ''
    : GRPS.map((g) => {
        const [x, y, bw, bh] = GROUP_DEFS[g].box;
        return `rect.hit.hit-${g} { x: ${x}; y: ${y}; width: ${bw}; height: ${bh}; rx: 3; fill: transparent; }`;
      }).join('\n');
  return `
    @grid: 1 / 100%;
    @content: @svg(
      viewBox: ${view};
      width: 100%;
      height: 100%;
      style {
        .lit { transition: opacity .35s ease-out; }
        .off .lit { opacity: 0; transition: opacity .6s ease-in; }
        .hit { pointer-events: all; cursor: pointer; }
      }
      defs {
        radialGradient#bulbglow {
          stop { offset: 0; stop-color: #fff1b8; stop-opacity: .9 }
          stop { offset: 1; stop-color: #fff1b8; stop-opacity: 0 }
        }
      }
      g {
        transform: ${flip}translate(${sx} ${sy}) scale(${k.toFixed(4)});
        rect { x: 0; y: 0; width: ${BOARD.w}; height: ${BOARD.h}; rx: 5; fill: #0f0b13; stroke: #2a2130; stroke-width: .8; }
        circle*4 { r: .9; fill: #231c29; cx: @pn(4, 106, 4, 106); cy: @pn(4, 4, 64, 64); }
        ${GRPS.map((g) => group(g, state[g], o)).join('\n')}
        ${hits}
      }
    );
  `;
}
