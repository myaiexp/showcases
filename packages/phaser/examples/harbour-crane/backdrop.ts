// Harbour Crane scenery: Gradient sky and sea, stars, skyline, barge, gantry
import * as Phaser from 'phaser';
import { WATER_Y } from './fx.ts';

const SKY_H = 2600;
const SKY_BOTTOM = 80;
const LEG_X = 192;

/** The sky from the horizon (ramp 0) up: afternoon gold and blue, then coral, violet and night. */
const SKY_BANDS = [
  { start: 0, end: 0.2, colorStart: 0xffe6bd, colorEnd: 0x9ccde8 },
  { start: 0.2, end: 0.45, colorStart: 0x9ccde8, colorEnd: 0xec9f8f },
  { start: 0.45, end: 0.72, colorStart: 0xec9f8f, colorEnd: 0x6b4a8f },
  { start: 0.72, end: 1, colorStart: 0x6b4a8f, colorEnd: 0x15153f },
];

export interface BackdropState {
  time: number;
  dt: number;
  bob: number;
  railY: number;
  gust: number;
  wind: number;
  /** The camera's centre height: the sun and stars fade with it. */
  camY: number;
}

export class Backdrop {
  private barge: Phaser.GameObjects.Image;
  private waveBack: Phaser.GameObjects.TileSprite;
  private waveFront: Phaser.GameObjects.TileSprite;
  private legs: Phaser.GameObjects.TileSprite[];
  private girder: Phaser.GameObjects.TileSprite;
  private flags: Phaser.GameObjects.Image[];
  private sun: Phaser.GameObjects.Gradient;
  private stars: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    // Sky: a linear ramp up from the horizon, flat past its ends (repeat mode 0).
    scene.add
      .gradient(
        { bands: SKY_BANDS, shapeMode: 0, repeatMode: 0, dither: true, start: { x: 0.5, y: 1 }, shape: { x: 0, y: -0.56 } },
        0,
        SKY_BOTTOM - SKY_H / 2,
        6000,
        SKY_H,
      )
      .setDepth(0);
    this.sun = scene.add
      .gradient(
        {
          shapeMode: 2,
          bands: [
            { start: 0, end: 0.16, colorStart: [1, 0.97, 0.82, 1], colorEnd: [1, 0.92, 0.7, 1] },
            { start: 0.16, end: 1, colorStart: [1, 0.86, 0.55, 0.5], colorEnd: [1, 0.7, 0.4, 0] },
          ],
          start: { x: 0.5, y: 0.5 },
          shape: { x: 0.5, y: 0 },
        },
        -150,
        -70,
        380,
        380,
      )
      .setScrollFactor(0.4)
      .setDepth(1);
    this.stars = scene.add.graphics().setDepth(1);
    for (let i = 0; i < 90; i++) {
      const a = (i * 2654435761) >>> 0;
      const x = ((a % 1400) - 700) | 0;
      const y = -1000 - ((a >>> 11) % 1500);
      this.stars.fillStyle(0xfff6e0, 0.5 + ((a >>> 5) % 50) / 100).fillCircle(x, y, 1 + ((a >>> 3) % 3) * 0.5);
    }
    scene.tweens.add({ targets: this.stars, alpha: 0.55, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    [-230, 40, 260, -60].forEach((x, i) => {
      const c = scene.add.image(x, -120 - i * 160, 'hc-cloud').setScrollFactor(0.8, 0.9).setDepth(2).setAlpha(0.8);
      scene.tweens.add({ targets: c, x: x + 140, duration: 26000 + i * 5000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    scene.add.tileSprite(0, WATER_Y + 6, 5000, 124, 'hc-skyline').setOrigin(0.5, 1).setScrollFactor(0.55, 0.92).setDepth(3).setAlpha(0.85);
    scene.add
      .gradient(
        {
          bands: [
            { start: 0, end: 0.1, colorStart: 0x3ab3a6, colorEnd: 0x1f7f90 },
            { start: 0.1, end: 1, colorStart: 0x1f7f90, colorEnd: 0x061a2c },
          ],
          shapeMode: 0,
          repeatMode: 0,
          dither: true,
          start: { x: 0.5, y: 0 },
          shape: { x: 0, y: 0.7 },
        },
        0,
        WATER_Y + 800,
        6000,
        1600,
      )
      .setDepth(4);
    this.waveBack = scene.add.tileSprite(0, WATER_Y - 6, 6000, 40, 'hc-wave-back').setOrigin(0.5, 0).setDepth(5);
    this.barge = scene.add.image(0, 0, 'hc-barge').setOrigin(0.5, 0).setDepth(6);
    this.legs = [-LEG_X, LEG_X].map((x) => scene.add.tileSprite(x, 0, 30, 100, 'hc-lattice').setOrigin(0.5, 0).setDepth(6));
    this.girder = scene.add.tileSprite(0, 0, LEG_X * 2 + 50, 22, 'hc-girder').setOrigin(0.5, 0).setDepth(10);
    this.flags = [-LEG_X, LEG_X].map((x) => scene.add.image(x, 0, 'hc-flag').setDepth(10));
    this.waveFront = scene.add.tileSprite(0, WATER_Y + 4, 6000, 40, 'hc-wave-front').setOrigin(0.5, 0).setDepth(11);
  }

  update(s: BackdropState): void {
    this.barge.setPosition(0, s.bob);
    this.waveBack.tilePositionX += s.dt * 14;
    this.waveBack.y = WATER_Y - 6 + Math.sin(s.time / 900) * 1.5;
    this.waveFront.tilePositionX -= s.dt * (22 + 40 * s.wind);
    this.waveFront.y = WATER_Y + 4 + Math.sin(s.time / 700 + 1) * 2;
    const top = s.railY - 24;
    this.girder.setPosition(0, top);
    for (const leg of this.legs) leg.setPosition(leg.x, top).setSize(30, 100 - top);
    // Flags: limp when calm, streaming with the gust (direction by sign) when it blows.
    const dir = s.gust >= 0 ? 1 : -1;
    const lift = Math.min(1, 0.15 + Math.abs(s.gust) * (0.4 + 0.6 * s.wind) * 1.4);
    this.flags.forEach((f, i) => {
      const side = i === 0 ? -1 : 1;
      f.setPosition(side * LEG_X, top - 6).setFlipX(dir < 0).setOrigin(dir > 0 ? 0 : 1, 0.5);
      f.setScale(0.5 + 0.5 * lift, 1).setAngle(dir * (1 - lift) * 70 + Math.sin(s.time / 90 + i) * 4 * lift);
    });
    // The sun sinks out of the picture as the stack climbs toward dusk.
    const sun = Phaser.Math.Clamp(1 - (-s.camY - 100) / 700, 0, 1);
    this.sun.setScale(sun).setVisible(sun > 0.02);
    this.stars.setVisible(s.camY < -700);
  }
}
