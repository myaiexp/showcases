// The arena itself: floor, portals, enemy and pickup pools, and the wave that feeds them
import * as Phaser from 'phaser';
import { Bolt, Enemy, Pickup, acquire, cull, pool, type PickupKind } from './entities.ts';
import type { Fx } from './fx.ts';
import { COLOR, PORTALS, SIZE } from './types.ts';
import { spawnPlan, type Spawn } from './waves.ts';

const LEAD_IN = 700;
const RING_R = 330;
const WAVE_GAP = 2.2;

export class Arena {
  readonly enemies: Phaser.Physics.Arcade.Group;
  readonly ebolts: Phaser.Physics.Arcade.Group;
  readonly pickups: Phaser.Physics.Arcade.Group;
  alive = 0;
  wave = 0;
  /** Called as each wave begins, wave number first. */
  onWave: (n: number) => void = () => {};
  private readonly scene: Phaser.Scene;
  private readonly fx: Fx;
  private readonly floor: Phaser.GameObjects.TileSprite;
  private readonly rim: Phaser.GameObjects.TileSprite;
  private readonly portals: Phaser.GameObjects.Image[] = [];
  private readonly glowUntil: number[] = PORTALS.map(() => 0);
  private plan: Spawn[] = [];
  private idx = 0;
  private t = 0;
  private gap = 0;
  private turrets = 0;
  private swirlT = 0;
  private seed = 1;

  constructor(scene: Phaser.Scene, fx: Fx) {
    this.scene = scene;
    this.fx = fx;
    // The world beyond the walls is the same grid, dimmer, so a wide screen never shows bars.
    this.rim = scene.add.tileSprite(-900, -900, SIZE + 1800, SIZE + 1800, 'grid').setOrigin(0).setAlpha(0.4).setDepth(0);
    scene.add.rectangle(0, 0, SIZE, SIZE, 0x0b0f2c).setOrigin(0).setDepth(0.5);
    this.floor = scene.add.tileSprite(0, 0, SIZE, SIZE, 'grid').setOrigin(0).setAlpha(0.85).setDepth(1);
    const wall = scene.add.graphics().setDepth(1.5);
    wall.lineStyle(5, COLOR.cyan, 0.9).strokeRect(0, 0, SIZE, SIZE);
    wall.lineStyle(2, COLOR.violet, 0.55).strokeRect(-9, -9, SIZE + 18, SIZE + 18);
    for (const p of PORTALS) {
      this.portals.push(scene.add.image(p.x, p.y, 'portal').setDepth(1.6).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD));
    }
    this.pickups = pool(scene, Pickup, 'pickup-spread', 4, 2.5, Phaser.BlendModes.ADD);
    this.enemies = pool(scene, Enemy, 'drifter', 100, 3);
    this.ebolts = pool(scene, Bolt, 'ebolt', 48, 3.5, Phaser.BlendModes.ADD);
    for (const b of this.ebolts.getChildren() as Bolt[]) (b.body as Phaser.Physics.Arcade.Body).setCircle(5, 2, 2);
  }

  reset(seed: number): void {
    this.seed = seed;
    this.wave = 0;
    this.plan = [];
    this.idx = 0;
    this.t = 0;
    this.gap = 0.2;
    this.alive = 0;
    this.glowUntil.fill(0);
    for (const g of [this.enemies, this.ebolts, this.pickups]) {
      for (const o of g.getChildren() as Phaser.Physics.Arcade.Image[]) {
        this.scene.tweens.killTweensOf(o);
        if (o.active) o.disableBody(true, true);
      }
    }
    this.floor.setTint(0xffffff);
  }

  private startWave(n: number): void {
    this.wave = n;
    this.plan = spawnPlan(n, this.seed, PORTALS.length);
    this.idx = 0;
    this.t = 0;
    this.glowUntil.fill(0);
    this.turrets = this.plan.filter((s) => s.kind === 'turret').length;
    const hue = Phaser.Display.Color.HSVToRGB(((n * 0.13) % 1 + 0.55) % 1, 0.45, 1) as Phaser.Types.Display.ColorObject;
    this.floor.setTint(Phaser.Display.Color.GetColor(hue.r, hue.g, hue.b));
    this.onWave(n);
  }

  /** Spawns one enemy (a splitter's pieces come through here too). */
  spawn(kind: Enemy['kind'], x: number, y: number, mini = false): Enemy | null {
    const e = acquire<Enemy>(this.enemies);
    if (!e) return null;
    e.go(kind, x, y, mini, 1 + Math.min(0.7, this.wave * 0.03));
    return e;
  }

  dropPickup(pick: PickupKind, x: number, y: number): void {
    const p = acquire<Pickup>(this.pickups);
    if (!p) return;
    this.scene.tweens.killTweensOf(p);
    p.drop(pick, x, y);
    this.scene.tweens.add({ targets: p, scale: 1, duration: 320, ease: 'Back.out' });
  }

  shoot(x: number, y: number, angle: number, speed: number): void {
    const b = acquire<Bolt>(this.ebolts);
    b?.fire(x, y, angle, speed, 4);
  }

  private place(s: Spawn): { x: number; y: number } {
    if (s.kind === 'turret') {
      const a = (s.portal / Math.max(1, this.turrets)) * Math.PI * 2 + Math.PI / 8;
      return { x: SIZE / 2 + Math.cos(a) * RING_R, y: SIZE / 2 + Math.sin(a) * RING_R };
    }
    const p = PORTALS[s.portal % PORTALS.length]!;
    return { x: p.x + (Math.random() - 0.5) * 36, y: p.y + (Math.random() - 0.5) * 36 };
  }

  update(dt: number, px: number, py: number): void {
    // Wave bookkeeping: spawn what is due, open portals shortly before.
    if (this.wave === 0 || (this.idx >= this.plan.length && this.alive === 0)) {
      this.gap -= dt;
      if (this.gap <= 0) {
        this.gap = WAVE_GAP;
        this.startWave(this.wave + 1);
      }
    } else {
      this.t += dt * 1000;
      for (let j = this.idx; j < this.plan.length && this.plan[j]!.t - LEAD_IN <= this.t; j++) {
        const s = this.plan[j]!;
        if (s.kind !== 'turret') this.glowUntil[s.portal] = this.t + 250;
      }
      while (this.idx < this.plan.length && this.plan[this.idx]!.t <= this.t) {
        const s = this.plan[this.idx]!;
        const at = this.place(s);
        if (!this.spawn(s.kind, at.x, at.y)) break;
        if (s.kind !== 'turret') this.flare(s.portal);
        this.idx++;
      }
    }
    this.swirlT -= dt;
    for (let i = 0; i < this.portals.length; i++) {
      const on = this.glowUntil[i]! > this.t && this.wave > 0;
      const img = this.portals[i]!;
      img.rotation += dt * (on ? 3 : 0.4);
      img.setAlpha(on ? 1 : 0.3);
      if (on && this.swirlT <= 0) this.fx.swirl(img.x, img.y, this.t / 1000 + i);
    }
    if (this.swirlT <= 0) this.swirlT = 0.035;

    let alive = 0;
    for (const e of this.enemies.getChildren() as Enemy[]) {
      if (!e.active) continue;
      alive++;
      e.step(dt, px, py);
      if (e.kind === 'turret' && e.armed) {
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = Math.max(1.1, 2.3 - this.wave * 0.04);
          const a = Math.atan2(py - e.y, px - e.x);
          this.shoot(e.x, e.y, a, 230);
          if (this.wave >= 10) {
            this.shoot(e.x, e.y, a + 0.3, 230);
            this.shoot(e.x, e.y, a - 0.3, 230);
          }
        }
      }
    }
    this.alive = alive;
    cull(this.ebolts, dt, SIZE);
    for (const p of this.pickups.getChildren() as Pickup[]) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) p.disableBody(true, true);
      else if (p.life < 2) p.setAlpha(Math.sin(p.life * 22) > 0 ? 1 : 0.25);
    }
  }

  private flare(portal: number): void {
    const img = this.portals[portal]!;
    this.scene.tweens.killTweensOf(img);
    img.setScale(1.5);
    this.scene.tweens.add({ targets: img, scale: 1, duration: 320, ease: 'Cubic.out' });
  }
}
