// Helpers for the world scene: what the autopilot sees, and where the camera leans
import * as Phaser from 'phaser';
import type { Arena } from './arena.ts';
import { Bolt, Enemy, Pickup, arcade } from './entities.ts';
import type { Mover, View } from './types.ts';
import type { Kind } from './waves.ts';

/** How hard the autopilot steers away from each kind. */
const DANGER: Record<Kind, number> = { drifter: 1, splitter: 1.2, dasher: 1.2, turret: 0.6 };

function dangerOf(e: Enemy): number {
  if (e.kind === 'dasher' && e.charging) return 2.4;
  if (e.kind === 'drifter' && e.mini) return 0.8;
  return DANGER[e.kind];
}

/** Fills the autopilot's preallocated view from the live pools. */
export function fillView(v: View, movers: Mover[], player: Phaser.Physics.Arcade.Image, arena: Arena): View {
  const body = arcade(player);
  v.px = player.x;
  v.py = player.y;
  v.pvx = body.velocity.x;
  v.pvy = body.velocity.y;
  let n = 0;
  for (const e of arena.enemies.getChildren() as Enemy[]) {
    if (!e.active) continue;
    const m = movers[n++]!;
    const eb = arcade(e);
    m.x = e.x;
    m.y = e.y;
    m.vx = eb.velocity.x;
    m.vy = eb.velocity.y;
    m.foe = true;
    m.w = dangerOf(e);
  }
  for (const b of arena.ebolts.getChildren() as Bolt[]) {
    if (!b.active) continue;
    const m = movers[n++]!;
    m.x = b.x;
    m.y = b.y;
    m.vx = m.vy = 0;
    m.foe = false;
    m.w = 1.7;
  }
  v.n = n;
  let np = 0;
  for (const p of arena.pickups.getChildren() as Pickup[]) {
    if (!p.active) continue;
    v.pickups[np]!.x = p.x;
    v.pickups[np]!.y = p.y;
    np++;
  }
  v.np = np;
  return v;
}

/**
 * Leans the camera's focus from the player toward the enemies near them, so a fight is on
 * screen before it reaches the ship. The lean is capped to a share of the half-view on each
 * axis, which keeps the player in frame at every aspect ratio.
 */
export function leanCamera(
  cam: Phaser.Cameras.Scene2D.Camera,
  arena: Arena,
  player: Phaser.Physics.Arcade.Image,
  lean: Phaser.Math.Vector2,
  focus: Phaser.Math.Vector2,
  dt: number,
): void {
  const px = player.x;
  const py = player.y;
  let sx = 0;
  let sy = 0;
  let sw = 0;
  for (const e of arena.enemies.getChildren() as Enemy[]) {
    if (!e.active) continue;
    const d = Math.hypot(e.x - px, e.y - py);
    if (d > 800) continue;
    const w = 1 / (1 + d / 250);
    sx += (e.x - px) * w;
    sy += (e.y - py) * w;
    sw += w;
  }
  const hx = (cam.width / cam.zoom / 2) * 0.55;
  const hy = (cam.height / cam.zoom / 2) * 0.55;
  const tx = sw > 0 ? Phaser.Math.Clamp((sx / sw) * 0.75, -hx, hx) : 0;
  const ty = sw > 0 ? Phaser.Math.Clamp((sy / sw) * 0.75, -hy, hy) : 0;
  const k = Math.min(1, dt * 2.5);
  lean.set(lean.x + (tx - lean.x) * k, lean.y + (ty - lean.y) * k);
  focus.set(px + lean.x, py + lean.y);
}
