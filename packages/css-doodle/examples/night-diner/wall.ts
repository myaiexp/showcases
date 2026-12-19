// Night diner: the brick wall and the coloured wash the sign throws on it, as doodle code
import { GRPS, GROUP_DEFS } from './glyphs.ts';
import type { Layout } from './layout.ts';

const rgb = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** Running-bond bricks: every brick its own @r tint, mortar as an inset line, even rows shifted half a brick. */
export function wallCode(lay: Layout): string {
  const { cols, rows, bw, bh } = lay;
  return `
    @grid: ${cols}x${rows} / ${Math.round(cols * bw)}px ${Math.round(rows * bh)}px;
    :container { position: absolute; left: 0; top: 0; background: #130d10; }
    @size: 100%;
    background: hsl(@r(4, 20), @r(28, 48)%, @r(9, 19)%);
    box-shadow:
      inset 0 0 0 1.5px #0d080a,
      inset 2px 2px 2px rgba(255, 190, 160, .07),
      inset -2px -3px 5px rgba(0, 0, 0, .45);
    opacity: @r(.78, 1);
    @row(even) { transform: translateX(-50%); }
  `;
}

/** One cell per tube group, each a big soft light in the group's colour at its place on the wall. */
export function washCode(lay: Layout): string {
  const lights = GRPS.map((g, i) => {
    const { x, y, r } = lay.glow[g];
    const c = GROUP_DEFS[g].color;
    const grad = `radial-gradient(ellipse ${Math.round(r * 1.5)}px ${Math.round(r * 1.15)}px at ${x}px ${y}px, ${rgb(c, 0.5)}, ${rgb(c, 0.16)} 55%, transparent 100%)`;
    return g === 'diner'
      ? `:nth-child(${i + 1}):after { content: ''; position: absolute; inset: 0; background: ${grad}; animation: wash-flaky @r(5, 7)s infinite; }`
      : `:nth-child(${i + 1}) { background: ${grad}; }`;
  }).join('\n');
  return `
    @grid: 4x1 / 100%;
    :container { position: absolute; inset: 0; }
    @size: 100%;
    position: absolute;
    left: 0;
    top: 0;
    transition: opacity .7s ease-out;
    ${lights}
    @keyframes wash-flaky {
      0% { opacity: 1 }
      9% { opacity: @r(.45, .8) }
      11% { opacity: 1 }
      37% { opacity: 1 }
      38% { opacity: @r(.1, .4) }
      41% { opacity: 1 }
      63% { opacity: @r(.5, .9) }
      66% { opacity: 1 }
      100% { opacity: 1 }
    }
  `;
}
