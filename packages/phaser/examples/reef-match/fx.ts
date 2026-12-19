// Effects: clear bursts, ambient bubbles, a pool of score pops and the water layer with its Displacement filter
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { BOARD, INK } from './consts.ts';

const POPS = 10;

export class Fx {
  private scene: Phaser.Scene;
  private burst: Phaser.GameObjects.Particles.ParticleEmitter;
  private pops: Phaser.GameObjects.Text[] = [];
  private next = 0;
  private water: Phaser.GameObjects.TileSprite;
  private disp: Phaser.Filters.Displacement | null = null;
  private preview: boolean;

  constructor(scene: Phaser.Scene, preview: boolean) {
    this.scene = scene;
    this.preview = preview;
    this.water = scene.add.tileSprite(BOARD / 2, BOARD / 2, BOARD + 16, BOARD + 16, 'reef-caustic').setDepth(1).setTileScale(1.6).setAlpha(0.9);
    this.water.enableFilters();
    this.disp = this.water.filters?.internal.addDisplacement('reef-dmap', 0.012, 0.012) ?? null;
    this.burst = scene.add
      .particles(0, 0, 'reef-spark', {
        emitting: false,
        maxAliveParticles: preview ? 60 : 160,
        lifespan: { min: 320, max: 640 },
        speed: { min: 70, max: 230 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        gravityY: 260,
        blendMode: 'ADD',
      })
      .setDepth(5);
    scene.add
      .particles(0, 0, 'reef-bubble', {
        x: { min: 0, max: BOARD },
        y: BOARD + 10,
        maxAliveParticles: 18,
        frequency: 700,
        lifespan: 5200,
        speedY: { min: -70, max: -35 },
        speedX: { min: -8, max: 8 },
        scale: { min: 0.6, max: 1.5 },
        alpha: { start: 0.65, end: 0 },
      })
      .setDepth(2);
    for (let n = 0; n < POPS; n++) {
      this.pops.push(
        label(scene, 0, 0, '', { fontSize: '30px', fontStyle: '800', color: '#ffffff', stroke: '#06222f', strokeThickness: 6 })
          .setOrigin(0.5)
          .setDepth(6)
          .setVisible(false),
      );
    }
  }

  /** Called every frame: the water scrolls while its displacement breathes. */
  tick(time: number): void {
    this.water.tilePositionX = time * 0.012;
    this.water.tilePositionY = time * 0.006;
    if (this.disp) {
      this.disp.x = 0.012 + Math.sin(time / 900) * 0.01;
      this.disp.y = 0.012 + Math.cos(time / 1300) * 0.01;
    }
  }

  explode(x: number, y: number, colour: number, n: number): void {
    this.burst.setParticleTint(colour);
    this.burst.explode(this.preview ? Math.ceil(n / 2) : n, x, y);
  }

  /** A score pop: reused round-robin, rising and fading. */
  pop(x: number, y: number, text: string, colour: number, size: number): void {
    const t = this.pops[this.next++ % POPS]!;
    this.scene.tweens.killTweensOf(t);
    t.setText(text).setPosition(x, y).setVisible(true).setAlpha(1).setScale(size / 30).setTint(colour);
    this.scene.tweens.add({
      targets: t,
      y: y - 46,
      alpha: 0,
      scale: (size / 30) * 1.25,
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => t.setVisible(false),
    });
  }

  /** Nothing is left running when a round restarts. */
  clearPops(): void {
    for (const t of this.pops) {
      this.scene.tweens.killTweensOf(t);
      t.setVisible(false);
    }
  }
}

/** The rock pool around the board: rocks, a sandy rim, the pool floor. Static, drawn once. */
export function drawSurround(scene: Phaser.Scene): void {
  const g = scene.add.graphics().setDepth(0);
  g.fillStyle(0x0b3040).fillRect(-1600, -1600, BOARD + 3200, BOARD + 3200);
  let s = 7;
  const rnd = (): number => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let n = 0; n < 110; n++) {
    const a = rnd() * Math.PI * 2;
    const d = BOARD * 0.62 + rnd() * 1100;
    const x = BOARD / 2 + Math.cos(a) * d;
    const y = BOARD / 2 + Math.sin(a) * d;
    const r = 26 + rnd() * 70;
    const c = [0x123f52, 0x0f3547, 0x17495c, 0x1b5266][Math.floor(rnd() * 4)]!;
    g.fillStyle(INK, 0.5).fillEllipse(x + 5, y + 8, r * 2.1, r * 1.5);
    g.fillStyle(c).fillEllipse(x, y, r * 2, r * 1.45);
    g.fillStyle(0x2a6a7c, 0.5).fillEllipse(x - r * 0.2, y - r * 0.3, r * 1.1, r * 0.55);
  }
  g.fillStyle(INK, 0.55).fillRoundedRect(-18, -10, BOARD + 36, BOARD + 40, 34);
  g.fillStyle(0xd1ad72).fillRoundedRect(-18, -18, BOARD + 36, BOARD + 36, 34);
  g.fillStyle(0xe9cf98).fillRoundedRect(-14, -14, BOARD + 28, 18, 14);
  g.fillStyle(0x0a4a63).fillRoundedRect(-8, -8, BOARD + 16, BOARD + 16, 26);
}
