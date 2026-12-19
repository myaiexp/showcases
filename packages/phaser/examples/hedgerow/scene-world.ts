// The world scene: the garden, the beetles walking the spline, the defenders and the drag-and-drop tray
import * as Phaser from 'phaser';
import { fitCamera, onResize } from '../../shared/game/view.ts';
import { think, type Intent, type View } from './autopilot.ts';
import { BOLT_SPEED, Bolts, type Bolt } from './bolts.ts';
import { Bugs, type Bug, type Puddle } from './bugs.ts';
import type { GameCtx } from './consts.ts';
import { Controls } from './controls.ts';
import { Slot, drawPips } from './defender.ts';
import { KINDS, statOf, type Kind } from './defenders.ts';
import { cost, sellValue, upgradeCost } from './economy.ts';
import { CONTROL, PLOTS } from './garden.ts';
import { Human } from './input.ts';
import { layoutOf, type Layout } from './layout.ts';
import { coverages } from './plots.ts';
import { beginWave, endWave, newRound, scoreOf, tickWave, unspawned, type Round } from './round.ts';
import { buildScenery } from './scenery.ts';
import { defKey, K, makeCreatures } from './textures.ts';
import { makeWorldTextures } from './textures-world.ts';
import { lead, makeTrack, type Track } from './track.ts';
import { Tray } from './tray.ts';
import type { Spawn } from './waves.ts';

const STEP = 6;
const RES_FF = [1, 2, 3];

export class World extends Phaser.Scene {
  private g: GameCtx;
  private r: Round = newRound();
  private track!: Track;
  private slots: Slot[] = [];
  private bugs!: Bugs;
  private bolts!: Bolts;
  private tray!: Tray;
  private ctl!: Controls;
  private puffs!: Phaser.GameObjects.Particles.ParticleEmitter;
  private rings: Phaser.GameObjects.Image[] = [];
  private fly!: Phaser.GameObjects.Image;
  private patch!: Phaser.GameObjects.Image;
  private pips!: Phaser.GameObjects.Graphics;
  private human = new Human();
  private lay!: Layout;
  private busy = false;
  private endTimer: Phaser.Time.TimerEvent | null = null;
  private sig = '';
  private due: Spawn[] = [];
  private puddles: Puddle[] = [];
  private tmp = { x: 0, y: 0 };
  private view!: View;

  constructor(g: GameCtx) {
    super('world');
    this.g = g;
  }

  create(): void {
    const pre = this.g.stage.preview;
    makeCreatures(this);
    makeWorldTextures(this);
    const path = this.add.path(CONTROL[0]!.x, CONTROL[0]!.y);
    path.splineTo(CONTROL.slice(1).map((p) => new Phaser.Math.Vector2(p.x, p.y)));
    const n = Math.round(path.getLength() / STEP);
    // Path.getPoint is arc-length parameterised, so these points are evenly spaced.
    const pts = path.getSpacedPoints(n).map((p) => ({ x: p.x, y: p.y }));
    this.track = makeTrack(pts, path.getLength() / n);
    this.patch = buildScenery(this, path, pts).patch;
    this.slots = PLOTS.map((p, i) => new Slot(this, i, p, !pre));
    this.pips = this.add.graphics().setDepth(12);
    this.bugs = new Bugs(this);
    this.bolts = new Bolts(this);
    this.tray = new Tray(this, !pre);
    this.ctl = new Controls(this, this.slots, this.tray, this.human, { playing: this.playing, seeds: () => this.r.seeds, layout: () => this.lay }, !pre);
    this.puffs = this.add.particles(0, 0, 'hr-spark', {
      emitting: false, lifespan: { min: 260, max: 520 }, speed: { min: 30, max: 110 }, scale: { start: 0.55, end: 0 },
      tint: [0xffd166, 0x8fd16a, 0xfff2a8], maxAliveParticles: 70,
    }).setDepth(26);
    for (let i = 0; i < 4; i++) this.rings.push(this.add.image(0, 0, 'hr-ring').setVisible(false).setDepth(28));
    this.fly = this.add.image(0, 0, defKey('thorn', 0)).setScale(1 / K).setVisible(false).setDepth(55);
    const cov = { thorn: [] as number[], honey: [] as number[], gust: [] as number[] };
    for (const k of KINDS) cov[k] = coverages(PLOTS, statOf(k, 0).range, this.track.pts, this.track.step);
    this.view = { seeds: 0, phase: 'prep', phaseTime: 0, busy: false, preview: pre, plots: PLOTS.map(() => ({ kind: null, level: 0 })), cov };
    this.physics.add.overlap(this.bolts.group, this.bugs.group, (a, b) => this.onHit(a as Bolt, b as Bug));
    onResize(this, (s) => {
      this.lay = layoutOf(s, pre);
      const cam = this.cameras.main.setViewport(0, this.lay.bar * s.res, s.width * s.res, this.lay.view.height * s.res);
      fitCamera(cam, this.lay.rect, 4);
      let tray = this.lay.tray;
      if (!this.lay.landscape) {
        const viewH = (this.lay.view.height * s.res) / cam.zoom;
        const top = -Math.min(Math.max(0, viewH - 624) * 0.2, 60);
        cam.centerOn(this.lay.rect.width / 2, top + viewH / 2);
        tray = { ...tray, y: top + viewH - tray.height - 6 };
      }
      this.tray.layout(tray, this.lay.landscape);
      this.ctl.pop.place(this.lay.zoom, this.lay.rect);
    });
    const offFlow = this.g.flow.on((p) => {
      if (p === 'over') return;
      this.resetRound();
      if (p === 'play') this.human.swallow(this.input.manager.pointers);
    });
    const offBus = [this.g.bus.on('next', () => this.human.push({ next: true })), this.g.bus.on('ff', () => this.human.push({ ff: (this.r.ff % 3) + 1 }))];
    const stop = (): void => {
      offFlow();
      for (const e of offBus) e.off('next').off('ff');
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    this.events.once(Phaser.Scenes.Events.DESTROY, stop);
    this.resetRound();
    this.scene.launch('hud');
  }

  private playing = (): boolean => this.g.flow.phase === 'play' && !this.r.dead;

  private setFf(n: number): void {
    const f = RES_FF.includes(n) ? n : 1;
    if (f === this.r.ff) return;
    this.r.ff = f;
    this.time.timeScale = f;
    this.tweens.timeScale = f;
    this.physics.world.timeScale = 1 / f;
  }

  private resetRound(): void {
    this.endTimer?.remove();
    this.endTimer = null;
    this.tweens.killTweensOf(this.fly);
    this.fly.setVisible(false);
    this.busy = false;
    this.bugs.clear();
    this.bolts.clear();
    for (const s of this.slots) s.clear();
    this.ctl.closePop();
    this.human.read();
    this.r = newRound();
    this.g.hud.result = null;
    this.time.timeScale = this.tweens.timeScale = this.physics.world.timeScale = 1;
    drawPips(this.pips, this.slots);
    this.sig = '';
    this.publish();
  }

  private commit(slot: Slot, kind: Kind): void {
    slot.set(kind, 0);
    this.pop3(slot);
    this.puffs.explode(7, slot.pos.x, slot.pos.y);
    drawPips(this.pips, this.slots);
  }

  private pop3(slot: Slot): void {
    slot.img.setScale(0.3 / K);
    this.tweens.add({ targets: slot.img, scale: 0.8 / K, duration: 260, ease: 'Back.easeOut' });
  }

  private place(kind: Kind, plot: number, instant: boolean): void {
    const slot = this.slots[plot];
    if (!slot?.free || this.r.seeds < cost(kind)) {
      if (slot) this.tweens.add({ targets: slot.ring, scale: 0.38, duration: 110, yoyo: true });
      return;
    }
    this.r.seeds -= cost(kind);
    if (instant) return this.commit(slot, kind);
    const from = this.tray.home[KINDS.indexOf(kind)]!;
    this.busy = true;
    this.fly.setTexture(defKey(kind, 0)).setPosition(from.x, from.y).setScale(1 / K).setVisible(true);
    this.tweens.add({
      targets: this.fly, x: slot.pos.x, y: slot.pos.y - 6, scale: 0.8 / K, duration: 520, ease: 'Sine.easeInOut',
      onComplete: () => {
        this.fly.setVisible(false);
        this.busy = false;
        this.commit(slot, kind);
      },
    });
  }

  private apply(it: Intent): void {
    if (this.r.dead) return;
    if (it.ff !== undefined) this.setFf(it.ff);
    if (it.place) this.place(it.place.kind, it.place.plot, this.g.flow.phase === 'play');
    const slot = this.slots[it.upgrade ?? it.sell ?? -1];
    if (slot?.kind && it.upgrade !== undefined) {
      const price = upgradeCost(slot.kind, slot.level);
      if (price !== null && this.r.seeds >= price) {
        this.r.seeds -= price;
        slot.set(slot.kind, slot.level + 1);
        this.pop3(slot);
        this.puffs.explode(9, slot.pos.x, slot.pos.y);
        drawPips(this.pips, this.slots);
      }
    } else if (slot?.kind && it.sell !== undefined) {
      this.r.seeds += sellValue(slot.kind, slot.level);
      this.puffs.explode(8, slot.pos.x, slot.pos.y);
      slot.clear();
      this.ctl.closePop();
      drawPips(this.pips, this.slots);
    }
    if (it.next && this.r.phase !== 'wave') beginWave(this.r);
  }

  private onHit(b: Bolt, bug: Bug): void {
    if (!b.active || !bug.active) return;
    b.disableBody(true, true);
    bug.hp -= Math.max(1, b.dmg - bug.armour);
    bug.flash = 0.07;
    if (bug.hp > 0) return;
    this.r.seeds += bug.reward;
    this.puffs.explode(9, bug.x, bug.y);
    bug.disableBody(true, true);
  }

  private bite(bug: Bug): void {
    this.r.lives = Math.max(0, this.r.lives - bug.bite);
    this.tweens.add({ targets: this.patch, angle: { from: -3, to: 3 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => this.patch.setAngle(0) });
    if (this.r.lives <= 0) this.lose();
  }

  private lose(): void {
    if (this.r.dead) return;
    this.r.dead = true;
    this.setFf(1);
    this.endTimer = this.time.delayedCall(1500, () => {
      const f = this.g.flow;
      const sc = scoreOf(this.r);
      const res = f.over(sc);
      this.g.hud.result = { score: sc, best: res.best, isNew: res.isNew, waves: this.r.cleared };
      if (f.phase === 'over') this.g.bus.emit('state');
    });
  }

  private fire(s: Slot): boolean {
    const st = statOf(s.kind!, s.level);
    let target: Bug | null = null;
    for (const b of this.bugs.list) {
      if (b.active && (b.x - s.pos.x) ** 2 + (b.y - s.pos.y) ** 2 <= st.range ** 2 && (!target || b.s > target.s)) target = b;
    }
    if (!target) return false;
    if (s.kind === 'thorn') {
      lead(this.track, target.s, target.eff, s.pos.x, s.pos.y - 8, BOLT_SPEED, this.tmp);
      this.bolts.fire(s.pos.x, s.pos.y - 8, this.tmp.x, this.tmp.y, st.damage, st.range);
    } else {
      this.bugs.pushBack(s.pos.x, s.pos.y, st.range, st.push, this.track);
      const ring = this.rings.find((q) => !q.visible) ?? this.rings[0]!;
      this.tweens.killTweensOf(ring);
      ring.setPosition(s.pos.x, s.pos.y).setVisible(true).setAlpha(0.85).setScale(0.12).setTint(0xd9ecff);
      this.tweens.add({ targets: ring, scale: (st.range * 2) / 128, alpha: 0, duration: 520, ease: 'Cubic.easeOut', onComplete: () => ring.setVisible(false) });
    }
    s.cd = st.every;
    return true;
  }

  private publish(): void {
    const r = this.r;
    const h = this.g.hud;
    const left = unspawned(r) + this.bugs.alive;
    const sig = `${r.seeds}|${r.lives}|${r.wave}|${r.cleared}|${r.phase}|${Math.max(0, Math.ceil(r.countdown))}|${left}|${r.ff}|${this.g.flow.phase}|${r.dead}`;
    if (sig === this.sig) return;
    this.sig = sig;
    Object.assign(h, { seeds: r.seeds, lives: r.lives, wave: r.wave, cleared: r.cleared, phase: r.phase, countdown: Math.max(0, Math.ceil(r.countdown)), left, ff: r.ff, score: scoreOf(r) });
    this.tray.refresh(r.seeds, this.playing());
    if (this.ctl.pop.open) this.ctl.pop.refresh(r.seeds);
    this.g.bus.emit('state');
  }

  override update(time: number, delta: number): void {
    const r = this.r;
    if (this.g.flow.phase === 'over') return;
    const v = this.view;
    this.slots.forEach((s, i) => {
      v.plots[i]!.kind = s.kind;
      v.plots[i]!.level = s.level;
    });
    Object.assign(v, { seeds: r.seeds, phase: r.phase, phaseTime: r.phaseTime, busy: this.busy });
    this.apply(this.g.flow.auto ? think(v) : this.human.read());
    if (r.dead) {
      this.publish();
      return;
    }
    const dt = (Math.min(delta, 100) / 1000) * r.ff;
    for (const sp of tickWave(r, dt, this.due)) this.bugs.spawn(sp, this.track);
    if (r.phase !== 'wave' && r.countdown <= 0) beginWave(r);
    this.puddles.length = 0;
    for (const s of this.slots) {
      if (s.kind !== 'honey') continue;
      const st = statOf('honey', s.level);
      this.puddles.push({ x: s.pos.x, y: s.pos.y, r: st.range, slow: st.slow });
    }
    this.bugs.update(dt, time, this.track, this.puddles, (b) => this.bite(b));
    for (const s of this.slots) {
      if (s.kind !== 'thorn' && s.kind !== 'gust') continue;
      s.cd -= dt;
      if (s.cd <= 0 && !this.fire(s)) s.cd = 0;
    }
    this.bolts.update(dt);
    if (r.phase === 'wave' && unspawned(r) === 0 && this.bugs.alive === 0 && !r.dead) {
      endWave(r);
      this.puffs.explode(14, 380, 250);
    }
    this.publish();
  }
}
