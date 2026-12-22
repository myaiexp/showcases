// cellToParent: climb from a cell to the resolution-0 origin and the world cell
import { cellEdgeLengthAvg, cellToBoundary, cellToLonLat, cellToParent, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to start from another cell.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let res = 8;
  let at: LonLat = city('Paris');
  let chain: bigint[] = [];
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  let shown = 0;
  let km = 100;
  let focus: [number, number] = [at[0], at[1]];
  const build = (): void => {
    chain = [lonLatToCell(at, res)];
    while (chain[chain.length - 1] !== 0n) chain.push(cellToParent(chain[chain.length - 1]!)); // ends at the world cell
    rings = chain.map((c) => cellToBoundary(c)); // the world cell has an empty boundary
    shown = 0;
  };
  const edgeKm = (i: number): number => (i >= chain.length - 1 ? 14000 : (cellEdgeLengthAvg(res - i) / 1000) * 4.2);

  map.render(() => {
    for (let i = shown; i >= 0; i--) {
      const hue = 200 - i * 20;
      if (i === chain.length - 1) {
        map.ctx.beginPath();
        map.path({ type: 'Sphere' });
        map.ctx.fillStyle = 'rgba(255,255,255,0.1)';
        map.ctx.fill();
      } else {
        map.cell(rings[i]!, { fill: `hsla(${hue},75%,55%,${i === shown ? 0.55 : 0.12})`, stroke: `hsla(${hue},90%,75%,0.9)`, width: i === shown ? 2 : 1 });
      }
    }
    map.dot(at, 3, '#fff', '#0b1220');
  });

  const click = (p: LonLat): void => ((at = p), build());
  stage.slider('start resolution', { min: 3, max: 12, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  map.onClick(click);
  build();
  let wait = 0;
  stage.frame((_t, dt) => {
    wait += dt;
    if (wait > 1) {
      wait = 0;
      shown = (shown + 1) % chain.length;
    }
    km *= (edgeKm(shown) / km) ** Math.min(1, dt * 3);
    const goal = cellToLonLat(chain[shown]!);
    focus = [focus[0] + (goal[0] - focus[0]) * Math.min(1, dt * 3), focus[1] + (goal[1] - focus[1]) * Math.min(1, dt * 3)];
    map.view(focus, km);
    const c = chain[shown]!;
    const label = shown === 0 ? `resolution ${res} cell` : c === 0n ? 'the world cell' : `parent at resolution ${res - shown}`;
    stage.say(`${label}: 0x${u64ToHex(c)}`);
    stage.info(chain.slice(0, shown + 1).map((id, i) => (i ? `cellToParent(0x${u64ToHex(chain[i - 1]!)}) → ${id === 0n ? '0n (world cell)' : '0x' + u64ToHex(id)}` : `lonLatToCell(point, ${res}) → 0x${u64ToHex(id)}`)).join('\n'));
  });
  return stage.dispose;
};

export default mount;
