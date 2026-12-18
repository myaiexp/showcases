// Render: paints one frame of the creature and the drifting snow into the fixed SVG elements
import { utils } from 'animejs';
import { heading, hsl, outlinePath, shape, spinePath, makeFrame, type Pt } from './body.ts';
import { BEAD_STEP, type Scene } from './scene.ts';
import { POINTS, type Look } from './species.ts';

interface Flake {
  x: number;
  y: number;
  z: number; // depth 0 (far) .. 1 (near)
  drift: number;
  phase: number;
}

export function createRenderer(scene: Scene) {
  const frame = makeFrame();
  const flakes: Flake[] = scene.snow.map(() => ({ x: 0, y: 0, z: 0, drift: 0, phase: 0 }));
  let w = 1;
  let h = 1;
  let last = '';

  const resize = (width: number, height: number): void => {
    w = width;
    h = height;
    scene.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    for (const f of flakes) {
      f.x = utils.random(0, w);
      f.y = utils.random(0, h);
      f.z = Math.pow(Math.random(), 1.6);
      f.drift = utils.random(4, 16);
      f.phase = utils.random(0, 6.28, 2);
    }
  };

  /** Colours only change while a species morph runs, so repaint them only when they do. */
  const paintColours = (look: Look): void => {
    const key = `${utils.round(look.hue, 0)}/${utils.round(look.hue2, 0)}/${utils.round(look.halo, 2)}`;
    if (key === last) return;
    last = key;
    const [a, b, c] = scene.stops as [SVGStopElement, SVGStopElement, SVGStopElement];
    a.setAttribute('stop-color', hsl(look.hue, 95, 72));
    b.setAttribute('stop-color', hsl(look.hue, 90, 52));
    c.setAttribute('stop-color', hsl(look.hue2, 85, 36));
    c.setAttribute('stop-opacity', '0.35');
    const glow = hsl(look.hue, 100, 62);
    scene.halo2.style.stroke = glow;
    scene.halo1.style.stroke = glow;
    scene.spine.style.stroke = hsl(look.hue, 100, 88);
    scene.lure.style.stroke = hsl(look.hue, 90, 70);
    scene.bulb.style.fill = hsl(look.hue, 100, 85);
    scene.headGlow.style.color = hsl(look.hue, 100, 62);
    scene.headCore.style.fill = hsl(look.hue, 100, 92);
    for (const bead of scene.beads) bead.style.fill = hsl(look.hue2 + 20, 100, 82);
    for (const ring of scene.rings) ring.style.stroke = hsl(look.hue, 100, 75);
  };

  const draw = (pts: Pt[], glow: { v: number }[], look: Look, t: number, scale: number): void => {
    paintColours(look);
    shape(pts, glow, look, t, scale, frame);
    const body = outlinePath(frame);
    const spine = spinePath(frame);
    scene.body.setAttribute('d', body);
    scene.halo2.setAttribute('d', body);
    scene.halo1.setAttribute('d', body);
    scene.spine.setAttribute('d', spine);

    let peak = 0;
    for (let i = 0; i < POINTS; i++) peak = Math.max(peak, glow[i]!.v);
    const base = look.halo * 0.28;
    scene.halo2.style.strokeWidth = `${(22 + 26 * peak) * scale}px`;
    scene.halo2.style.opacity = String(base * 0.35 + peak * 0.12);
    scene.halo1.style.strokeWidth = `${(8 + 10 * peak) * scale}px`;
    scene.halo1.style.opacity = String(base + peak * 0.3);
    scene.spine.style.opacity = String(0.35 + peak * 0.4);

    const hx = frame.sx[0]!;
    const hy = frame.sy[0]!;
    const tx = frame.sx[POINTS - 1]!;
    const ty = frame.sy[POINTS - 1]!;
    scene.grad.setAttribute('x1', String(utils.round(hx, 1)));
    scene.grad.setAttribute('y1', String(utils.round(hy, 1)));
    scene.grad.setAttribute('x2', String(utils.round(tx, 1)));
    scene.grad.setAttribute('y2', String(utils.round(ty, 1)));

    // photophores: one bead per few links, flaring as the pulse passes
    for (let b = 0; b < scene.beads.length; b++) {
      const i = (b + 1) * BEAD_STEP - 1;
      const on = i / look.len < 0.97;
      const g = glow[i]!.v;
      const bead = scene.beads[b]!;
      bead.setAttribute('cx', String(utils.round(frame.sx[i]!, 1)));
      bead.setAttribute('cy', String(utils.round(frame.sy[i]!, 1)));
      bead.setAttribute('r', String(utils.round(on ? (1.2 + frame.half[i]! * 0.22 + g * 3.2 * scale) : 0, 2)));
      bead.style.opacity = String(on ? utils.round(0.4 + g * 0.6, 2) : 0);
    }

    // head: a glowing bulb and a lure on a short stalk that bobs ahead of it
    const dir = heading(frame);
    const g0 = glow[0]!.v;
    const bob = Math.sin(t * 2.6) * 7 * scale;
    const lx = hx + dir.x * 34 * scale - dir.y * bob;
    const ly = hy + dir.y * 34 * scale + dir.x * bob;
    const cx = hx + dir.x * 22 * scale + dir.y * 14 * scale;
    const cy = hy + dir.y * 22 * scale - dir.x * 14 * scale;
    scene.lure.setAttribute('d', `M${utils.round(hx, 1)} ${utils.round(hy, 1)}Q${utils.round(cx, 1)} ${utils.round(cy, 1)} ${utils.round(lx, 1)} ${utils.round(ly, 1)}`);
    scene.bulb.setAttribute('cx', String(utils.round(lx, 1)));
    scene.bulb.setAttribute('cy', String(utils.round(ly, 1)));
    scene.bulb.setAttribute('r', String(utils.round((2.6 + g0 * 3) * scale, 2)));
    scene.headGlow.setAttribute('cx', String(utils.round(hx, 1)));
    scene.headGlow.setAttribute('cy', String(utils.round(hy, 1)));
    scene.headGlow.setAttribute('r', String(utils.round((30 + g0 * 28) * scale, 1)));
    scene.headCore.setAttribute('cx', String(utils.round(hx, 1)));
    scene.headCore.setAttribute('cy', String(utils.round(hy, 1)));
    scene.headCore.setAttribute('r', String(utils.round((3.5 + look.width * 0.3) * scale, 2)));
  };

  /** Marine snow: slow rise and sway, lit up where the creature passes. */
  const drift = (dt: number, t: number): void => {
    const hx = frame.sx[0]!;
    const hy = frame.sy[0]!;
    const mx = frame.sx[10]!;
    const my = frame.sy[10]!;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i]!;
      f.y -= f.drift * (0.3 + f.z) * dt;
      f.x += Math.sin(t * 0.6 + f.phase) * 6 * f.z * dt;
      if (f.y < -4) f.y = h + 4;
      if (f.x < -4) f.x = w + 4;
      else if (f.x > w + 4) f.x = -4;
      const d = Math.min(Math.hypot(f.x - hx, f.y - hy), Math.hypot(f.x - mx, f.y - my));
      const lit = Math.max(0, 1 - d / 150);
      const c = scene.snow[i]!;
      c.setAttribute('cx', String(utils.round(f.x, 1)));
      c.setAttribute('cy', String(utils.round(f.y, 1)));
      c.setAttribute('r', String(utils.round(0.7 + f.z * 1.6 + lit * 1.4, 2)));
      c.style.opacity = String(utils.round(0.12 + f.z * 0.3 + lit * 0.55, 2));
    }
  };

  return { resize, draw, drift };
}
