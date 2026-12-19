// The autopilot: weighted repulsion from threats, kiting around the nearest enemy, aim with lead
import { BOLT_SPEED, SIZE, type Intent, type View } from './types.ts';
import { leadAim, repel, wallPush } from './steer.ts';

const out: Intent = { mx: 0, my: 0, aim: 0, fire: false };
const CENTRE = SIZE / 2;
/** Fire only at targets well inside the view (the smallest view shows 260 units each way), so the fight happens mid-frame. */
const REACH = 230;

export function think(v: View): Intent {
  const me = { x: v.px, y: v.py };
  const rep = repel(me, v.things, 280, v.n);
  const wall = wallPush(me, SIZE, 170);
  let mx = rep.x * 1.7 + wall.x * 1.6;
  let my = rep.y * 1.7 + wall.y * 1.6;
  const pressure = Math.hypot(rep.x, rep.y);

  // The nearest enemy body: aim at it, and circle it when nothing is close.
  let near: (typeof v.things)[number] | null = null;
  let nd = Infinity;
  for (let i = 0; i < v.n; i++) {
    const t = v.things[i]!;
    if (!t.foe) continue;
    const d = Math.hypot(t.x - v.px, t.y - v.py);
    if (d < nd) {
      nd = d;
      near = t;
    }
  }
  if (near && nd < 460 && pressure < 1.4) {
    const dx = near.x - v.px;
    const dy = near.y - v.py;
    const side = v.pvx * -dy + v.pvy * dx >= 0 ? 1 : -1;
    mx += (-dy / nd) * side * 0.55;
    my += (dx / nd) * side * 0.55;
    if (nd > REACH - 30) {
      mx += (dx / nd) * 0.4;
      my += (dy / nd) * 0.4;
    }
  } else {
    const pull = near ? 0.6 : 1;
    mx += ((CENTRE - v.px) / SIZE) * pull;
    my += ((CENTRE - v.py) / SIZE) * pull;
  }

  // A pickup is worth a detour when it is quiet.
  if (pressure < 1.2) {
    let best = 380;
    for (let i = 0; i < v.np; i++) {
      const p = v.pickups[i]!;
      const d = Math.hypot(p.x - v.px, p.y - v.py);
      if (d < best) {
        best = d;
        mx += ((p.x - v.px) / d) * 0.9;
        my += ((p.y - v.py) / d) * 0.9;
      }
    }
  }

  const m = Math.hypot(mx, my);
  if (m < 0.1) {
    mx = my = 0;
  } else if (m > 1) {
    mx /= m;
    my /= m;
  }
  out.mx = mx;
  out.my = my;

  out.fire = false;
  if (near && nd < REACH) {
    const hit = leadAim(me, BOLT_SPEED, near, { x: near.vx, y: near.vy });
    const tx = hit ? hit.x : near.x;
    const ty = hit ? hit.y : near.y;
    out.aim = Math.atan2(ty - v.py, tx - v.px);
    out.fire = true;
  }
  return out;
}
