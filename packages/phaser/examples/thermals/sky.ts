// Thermals sky: Gradient dusk, stars, Noise clouds, ridges, evening multiply
import * as Phaser from 'phaser';
import { RIDGE_H, RIDGE_W, STAR_TILE } from './textures.ts';
import { lerp, mix, nightness, type View } from './view.ts';

// Band edges are exact binary fractions: with 0.12 + 0.16 style decimals the ramp texture can leave a
// one-texel gap between bands, which showed as a dashed line (dither on the background).
const SKY_BANDS = [
  { start: 0, end: 0.125, colorStart: 0xffd08e, colorEnd: 0xff9a6b },
  { start: 0.125, end: 0.25, colorStart: 0xff9a6b, colorEnd: 0xd9577a },
  { start: 0.25, end: 0.5, colorStart: 0xd9577a, colorEnd: 0x7a4a9a },
  { start: 0.5, end: 0.75, colorStart: 0x7a4a9a, colorEnd: 0x2a2a6b },
  { start: 0.75, end: 1, colorStart: 0x2a2a6b, colorEnd: 0x070b24 },
];
const GRADIENT_BASE = 100;
const NOISE_BASE = 128;
const DUSK = 0xffe6cf;
const NIGHT = 0x6672a2;
/** Ridge layers: parallax factors and the colour of the solid ground under each crest. */
const RIDGES = [
  { key: 'th-ridge-far', fx: 0.08, fy: 0.22, fill: 0xa77795, depth: 4 },
  { key: 'th-ridge-mid', fx: 0.26, fy: 0.5, fill: 0x6e4d78, depth: 5 },
];

export class Sky {
  private sky: Phaser.GameObjects.Gradient;
  private sun: Phaser.GameObjects.Gradient;
  private stars: Phaser.GameObjects.TileSprite;
  private twinkle: Phaser.GameObjects.TileSprite;
  private clouds: Phaser.GameObjects.NoiseSimplex2D;
  private shadows: Phaser.GameObjects.NoiseSimplex2D | null = null;
  private ridges: Phaser.GameObjects.TileSprite[] = [];
  private fills: Phaser.GameObjects.Rectangle[] = [];
  private dusk: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, preview: boolean) {
    this.sky = scene.add
      .gradient(
        { bands: SKY_BANDS, shapeMode: 0, repeatMode: 0, dither: true, start: { x: 0.5, y: 1 }, shape: { x: 0, y: -2.2 } },
        0,
        0,
        GRADIENT_BASE,
        GRADIENT_BASE,
      )
      .setOrigin(0, 0)
      .setDepth(0);
    this.stars = scene.add.tileSprite(0, 0, 100, 100, 'th-stars').setDepth(1).setAlpha(0);
    this.twinkle = scene.add.tileSprite(0, 0, 100, 100, 'th-stars').setDepth(1).setAlpha(0).setTilePosition(200, 90);
    this.sun = scene.add
      .gradient(
        {
          shapeMode: 2,
          bands: [
            { start: 0, end: 0.14, colorStart: [1, 0.96, 0.8, 1], colorEnd: [1, 0.9, 0.62, 1] },
            { start: 0.14, end: 1, colorStart: [1, 0.78, 0.5, 0.55], colorEnd: [1, 0.55, 0.4, 0] },
          ],
          start: { x: 0.5, y: 0.5 },
          shape: { x: 0.5, y: 0 },
        },
        0,
        0,
        GRADIENT_BASE,
        GRADIENT_BASE,
      )
      .setDepth(2);
    // Cloud banks: simplex noise, transparent where the value is low, scrolled with the flight.
    this.clouds = scene.add
      .noisesimplex2d(
        {
          noiseCells: [2, 1],
          noisePeriod: [0, 0],
          noiseIterations: 2,
          noiseValueFactor: 1.5,
          noiseValueAdd: -0.3,
          noiseColorStart: [1, 0.7, 0.62, 0],
          noiseColorEnd: [1, 0.86, 0.8, 0.8],
          noiseSeed: [4, 9],
        },
        0,
        0,
        NOISE_BASE,
        NOISE_BASE,
      )
      .setOrigin(0, 0)
      .setDepth(3);
    // The cloud quad ends in a hard edge, so a mask fades its lower rows to nothing.
    this.clouds.enableFilters();
    this.clouds.filters?.internal.addMask('th-fade');
    this.ridges = RIDGES.map((r) =>
      scene.add.tileSprite(0, 0, 100, RIDGE_H, r.key).setOrigin(0, 1).setDepth(r.depth),
    );
    this.fills = RIDGES.map((r) => scene.add.rectangle(0, 0, 100, 100, r.fill).setOrigin(0, 0).setDepth(r.depth));
    if (!preview) {
      // Depth of field: the farthest ridge is soft. Blur stands in for Tilt Shift, whose Bokeh shader
      // takes 100 samples per pixel and writes alpha 0 (it would add light, not blur). (A card skips every filter to stay light.)
      const far = this.ridges[0]!;
      far.enableFilters();
      far.filters?.internal.addBlur(0, 1.6, 1.6, 1, 0xffffff, 3).setPaddingOverride?.(6, 6, 6, 6);
      // Cloud shadows crawl over the hills: the same noise family, multiplied over the scenery.
      this.shadows = scene.add
        .noisesimplex2d(
          {
            noiseCells: [2, 1],
            noisePeriod: [0, 0],
            noiseIterations: 2,
            noiseValueFactor: 0.8,
            noiseValueAdd: 0.3,
            noiseColorStart: [0.78, 0.74, 0.86, 1],
            noiseColorEnd: [1, 1, 1, 1],
            noiseSeed: [8, 3],
          },
          0,
          0,
          NOISE_BASE,
          NOISE_BASE,
        )
        .setOrigin(0, 0)
        .setDepth(8)
        .setBlendMode(Phaser.BlendModes.MULTIPLY);
    }
    this.dusk = scene.add.rectangle(0, 0, 100, 100, DUSK).setOrigin(0, 0).setDepth(9).setBlendMode(Phaser.BlendModes.MULTIPLY);
    scene.tweens.add({ targets: this.twinkle, alpha: 0.35, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  update(v: View, camY: number): void {
    const night = nightness(v.dist);
    const cx = v.left + v.width / 2;
    const cy = v.top + v.height / 2;
    // Top-left origin, a pixel oversize: a centred quad can show a seam through its middle.
    this.sky.setPosition(v.left - 1, v.top - 1).setScale((v.width + 2) / GRADIENT_BASE, (v.height + 2) / GRADIENT_BASE);
    this.sky.offset = -0.62 * night;
    // The sun sits ahead, low, and sinks as the flight goes on.
    this.sun.setPosition(v.left + v.width * 0.8, v.top + v.height * lerp(0.56, 0.95, night));
    const glow = Math.max(0, 1 - night * 1.6);
    this.sun.setScale((v.height * 0.8 * glow) / GRADIENT_BASE).setVisible(glow > 0.02);
    const starA = Math.min(1, Math.max(0, (night - 0.3) / 0.45));
    for (const s of [this.stars, this.twinkle]) {
      s.setPosition(cx, cy).setSize(v.width, v.height).setTileScale(1 / v.zoom, 1 / v.zoom);
      s.setVisible(starA > 0.01);
    }
    this.stars.setAlpha(starA).setTilePosition(((v.base + cx) * 0.01) % STAR_TILE, (camY * 0.02) % STAR_TILE);
    this.twinkle.setTilePosition(((v.base + cx) * 0.012 + 200) % STAR_TILE, ((camY * 0.02) % STAR_TILE) + 90);
    // Noise cells are a fixed size in world units, so clouds keep their shape on every aspect ratio:
    // wide, flat banks in the upper half of the sky only.
    const band = v.height * 0.5;
    this.clouds.setPosition(v.left, v.top).setScale(v.width / NOISE_BASE, band / NOISE_BASE);
    this.clouds.noiseCells = [v.width / 620, band / 240];
    this.clouds.noiseOffset[0] = (v.base + v.left) * 0.25 / 620 + v.time * 0.00003;
    this.clouds.noiseOffset[1] = camY * 0.2 / 240;
    if (this.shadows) {
      this.shadows.setPosition(v.left, v.top).setScale(v.width / NOISE_BASE, v.height / NOISE_BASE);
      this.shadows.noiseCells = [v.width / 1100, v.height / 600];
      this.shadows.noiseOffset[0] = (v.base + v.left) * 0.6 / 1100;
      this.shadows.noiseOffset[1] = camY * 0.5 / 600 + 3;
    }
    RIDGES.forEach((r, i) => {
      const t = this.ridges[i]!;
      const fill = this.fills[i]!;
      const bottom = 372 + (1 - r.fy) * (camY - 100);
      // Skip the texture's first and last rows: bilinear wrap there blends the opaque bottom into the
      // transparent top and draws a faint line across the tile.
      t.setPosition(v.left - 1, bottom).setSize(v.width + 2, RIDGE_H - 2);
      t.tilePositionY = 1;
      t.tilePositionX = ((v.base + v.left) * r.fx) % RIDGE_W;
      // Overlap the tile's solid lower half: a seam at the tile's bottom edge showed as a faint
      // line across the sky when the two edges fell on different pixel rows.
      fill.setPosition(v.left - 1, bottom - 80).setSize(v.width + 2, v.height * 2 + 1480);
    });
    this.dusk.setPosition(v.left - 2, v.top - 2).setSize(v.width + 4, v.height + 4).setFillStyle(mix(DUSK, NIGHT, night));
  }
}
