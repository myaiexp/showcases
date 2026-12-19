// Moth dressing: lit table, lamps, caps, targets, flippers, moths, lights
import * as Phaser from 'phaser';
import { BALL_R, BUMPERS, BUMPER_CORE, FLIPPER_LEN, H, LANE_REST_Y, LANE_X, LOCK, SLINGS, SPINNER, TARGETS, W } from './geometry.ts';
import { Inserts } from './inserts.ts';
import type { Flipper } from './physics.ts';
import type { TableState } from './table.ts';
import { CAP_TINTS, FLIP_PAD, FLIP_THICK, TABLE } from './textures.ts';

const AMBIENT = 0x39466a;
const WARM = 0xffc27a;
const LAMPS = [
  { x: 52, y: 150, i: 1.15 },
  { x: 300, y: 312, i: 1.0 },
];
const BANK_LAMP = { x: 46, y: 322 };
const BASE = 0.42;

export class Dress {
  private scene: Phaser.Scene;
  private caps: Phaser.GameObjects.Image[] = [];
  private bumperLights: Phaser.GameObjects.Light[] = [];
  private lampLights: Phaser.GameObjects.Light[] = [];
  private bankLight: Phaser.GameObjects.Light;
  private slings: Phaser.GameObjects.Graphics[] = [];
  private targets: Phaser.GameObjects.Image[] = [];
  private flippers: Phaser.GameObjects.Image[] = [];
  private spinner: Phaser.GameObjects.Image;
  private plunger: Phaser.GameObjects.Image;
  private moths: Phaser.GameObjects.Image[] = [];
  private burst: Phaser.GameObjects.Particles.ParticleEmitter;
  private inserts: Inserts;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    scene.cameras.main.setBackgroundColor('#0a130f');
    scene.lights.enable().setAmbientColor(AMBIENT);
    scene.add.tileSprite(W / 2, H / 2, 3200, 3200, 'mp-ground').setDepth(-5);
    const { pad } = TABLE;
    scene.add.image(-pad, -pad, 'mp-table').setOrigin(0, 0).setDisplaySize(W + pad * 2, H + pad * 2).setLighting(true).setDepth(0);
    this.inserts = new Inserts(scene);

    for (const l of LAMPS) {
      scene.add.image(l.x, l.y, 'mp-lamp').setDisplaySize(34, 34).setDepth(2);
      this.lampLights.push(scene.lights.addLight(l.x, l.y, 210, WARM, l.i, 26));
    }
    scene.add.image(BANK_LAMP.x, BANK_LAMP.y, 'mp-lamp').setDisplaySize(26, 26).setDepth(2).setAlpha(0.7);
    this.bankLight = scene.lights.addLight(BANK_LAMP.x, BANK_LAMP.y, 150, WARM, 0.2, 24);
    scene.add.image(LOCK.x, LOCK.y, 'mp-lamp').setDisplaySize(LOCK.r * 2 + 6, LOCK.r * 2 + 6).setDepth(2).setTint(0x8a7a5a);

    BUMPERS.forEach((p, i) => {
      const d = BUMPER_CORE * 2 + 4;
      this.caps.push(scene.add.image(p.x, p.y, 'mp-cap').setDisplaySize(d, d).setTint(CAP_TINTS[i]!).setLighting(true).setDepth(3));
      this.bumperLights.push(scene.lights.addLight(p.x, p.y, 120, CAP_TINTS[i]!, BASE, 22));
    });
    for (const s of SLINGS) {
      const g = scene.add.graphics().setDepth(2);
      g.fillStyle(0xd9953c, 1).lineStyle(3, 0xffe2a0, 1);
      g.beginPath().moveTo(s.pts[0]![0], s.pts[0]![1]).lineTo(s.pts[1]![0], s.pts[1]![1]).lineTo(s.pts[2]![0], s.pts[2]![1]).closePath().fillPath().strokePath();
      this.slings.push(g);
    }
    for (const t of TARGETS) {
      this.targets.push(scene.add.image(t.x, t.y, 'mp-target').setDisplaySize(t.w, t.h).setLighting(true).setDepth(3));
    }
    this.spinner = scene.add.image(SPINNER.x, SPINNER.y, 'mp-spinner').setDisplaySize(SPINNER.w, 6).setDepth(3);
    for (let i = 0; i < 2; i++) {
      const w = FLIPPER_LEN + FLIP_PAD * 2;
      this.flippers.push(scene.add.image(0, 0, 'mp-flipper').setDisplaySize(w, FLIP_THICK).setOrigin(FLIP_PAD / w, 0.5).setLighting(true).setDepth(4));
    }
    this.plunger = scene.add.image(LANE_X, LANE_REST_Y + BALL_R, 'mp-plunger').setOrigin(0.5, 0).setDisplaySize(22, 60).setDepth(2);
    for (let i = 0; i < 3; i++) this.moths.push(scene.add.image(0, 0, 'mp-moth').setDisplaySize(22, 15).setDepth(7));

    scene.add
      .particles(0, 0, 'mp-dust', {
        x: { min: 0, max: W },
        y: { min: 0, max: H },
        lifespan: 4200,
        speedX: { min: -10, max: 10 },
        speedY: { min: -14, max: -2 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.65, end: 0 },
        frequency: 260,
        maxAliveParticles: 16,
        blendMode: 'ADD',
      })
      .setDepth(6);
    this.burst = scene.add
      .particles(0, 0, 'mp-spark', {
        emitting: false,
        lifespan: 420,
        speed: { min: 50, max: 150 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: 0xffe6a8,
        maxAliveParticles: 36,
        blendMode: 'ADD',
      })
      .setDepth(6);
  }

  private flash(light: Phaser.GameObjects.Light, to: number, back: number, ms = 260): void {
    this.scene.tweens.killTweensOf(light);
    light.intensity = to;
    this.scene.tweens.add({ targets: light, intensity: back, duration: ms, ease: 'Quad.easeOut' });
  }

  bumper(i: number, x: number, y: number): void {
    const cap = this.caps[i]!;
    const d = BUMPER_CORE * 2 + 4;
    this.scene.tweens.killTweensOf(cap);
    cap.setDisplaySize(d * 1.22, d * 1.22);
    this.scene.tweens.add({ targets: cap, displayWidth: d, displayHeight: d, duration: 180, ease: 'Back.easeOut' });
    this.flash(this.bumperLights[i]!, 2.8, BASE);
    this.burst.explode(7, x, y);
  }

  sling(i: number): void {
    const g = this.slings[i]!;
    this.scene.tweens.killTweensOf(g);
    g.setAlpha(0.5);
    this.scene.tweens.add({ targets: g, alpha: 1, duration: 200 });
  }

  /** A target goes down into the wall, or comes back up. */
  target(i: number, down: boolean): void {
    const t = this.targets[i]!;
    this.scene.tweens.killTweensOf(t);
    this.scene.tweens.add({ targets: t, x: down ? TARGETS[i]!.x - 11 : TARGETS[i]!.x, alpha: down ? 0.2 : 1, duration: 160 });
  }

  /** The lantern beside the bank flares. */
  lantern(): void {
    this.flash(this.bankLight, 3.2, 0.2, 700);
    this.burst.explode(12, BANK_LAMP.x, BANK_LAMP.y);
  }

  resetRound(): void {
    this.targets.forEach((_, i) => this.target(i, false));
  }

  update(time: number, flippers: Flipper[], s: Readonly<TableState>, spin: number, pull: number): void {
    flippers.forEach((f, i) => this.flippers[i]!.setPosition(f.spec.px, f.spec.py).setRotation(f.body.angle));
    this.spinner.setScale(SPINNER.w / 80, (6 / 12) * Math.max(0.14, Math.abs(Math.cos(spin))));
    this.plunger.setY(LANE_REST_Y + BALL_R + pull * 26);
    this.lampLights.forEach((l, i) => {
      l.intensity = LAMPS[i]!.i * (0.92 + 0.08 * Math.sin(time / 230 + i * 2));
    });
    if (s.lanternMs > 0) this.bankLight.intensity = Math.max(this.bankLight.intensity, 1.4 + 0.3 * Math.sin(time / 120));
    else if (!this.scene.tweens.isTweening(this.bankLight)) this.bankLight.intensity = 0.2;
    this.bumperLights.forEach((l, i) => {
      if (!this.scene.tweens.isTweening(l)) l.intensity = BASE + 0.12 * Math.sin(time / 400 + i * 2);
    });
    // The moths circle the two table lamps and the lock; they hurry when the lantern burns.
    const speed = s.lanternMs > 0 ? 2.4 : 1;
    const spots = [LAMPS[0]!, LAMPS[1]!, LOCK];
    this.moths.forEach((m, k) => {
      const a = (time / 700) * speed + k * 2.1;
      const r = 24 + k * 4;
      m.setPosition(spots[k]!.x + Math.cos(a) * r, spots[k]!.y + Math.sin(a * 1.3) * r * 0.8);
      m.setRotation(Math.cos(a) * 0.5).setScale(0.46, 0.46 * (0.55 + 0.45 * Math.abs(Math.sin(time / 55 + k))));
    });
    this.inserts.update(s, time);
  }
}
