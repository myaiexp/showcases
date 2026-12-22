// Rooftop Golf course: builds a hole's tilemap, walls, zones, movers, cup and flag
import { turnOf } from './camera.ts';
import * as Phaser from 'phaser';
import { HOLES } from './holes.ts';
import { centerOf, FAN_DIR, mergeRects, parseHole, SLOPE_DIR, TILE, type Layout, type TileRect } from './layout.ts';
import { bakeWalls } from './props.ts';
import type { Vec } from './shot.ts';
import { CUP_R, TILE_KEY, tileIndex } from './textures.ts';

export interface FanArea {
  x: number;
  y: number;
  w: number;
  h: number;
  dir: Vec;
}

/** Squares per half blade arm, and their size: dense enough that a fast ball cannot slip between. */
const SQ = 26;
const GAP = 22;

interface Blade {
  hub: Vec;
  reach: number;
  angle: { a: number };
  squares: Phaser.GameObjects.Zone[];
  bar: Phaser.GameObjects.Image;
}

/** The zones drawn with one character each: sand, water and the two chimney mouths. */
const ZONE_KIND: Record<string, string> = { ',': 'sand', '~': 'water', a: 'a', b: 'b' };

function zoneKind(ch: string): string | null {
  if (ch in SLOPE_DIR) return 'slope';
  if (ch in FAN_DIR) return 'fan';
  return ZONE_KIND[ch] ?? null;
}

const rectOf = (q: TileRect): { x: number; y: number; w: number; h: number } => ({
  x: (q.c + q.w / 2) * TILE,
  y: (q.r + q.h / 2) * TILE,
  w: q.w * TILE,
  h: q.h * TILE,
});

/** Shadow filter that throws a short shadow down and right of a raised object `dim` pixels across. */
export function raise(img: Phaser.GameObjects.Image, dim: number): void {
  img.enableFilters();
  const sh = img.filters!.internal.addShadow(-2, -2, 14 / dim / 2.04, 0.55, 0x05080f, 8, 1);
  sh.setPaddingOverride(-24, -24, 24, 24);
}

export class Course {
  readonly walls: Phaser.Physics.Arcade.StaticGroup;
  readonly zones: Phaser.Physics.Arcade.StaticGroup;
  readonly movers: Phaser.Physics.Arcade.Group;
  layout!: Layout;
  /** The hole's rectangle in world units. */
  rect = { x: 0, y: 0, width: 0, height: 0 };
  tee: Vec = { x: 0, y: 0 };
  cup: Vec = { x: 0, y: 0 };
  chimneys: { a: Vec; b: Vec } | null = null;
  fans: FanArea[] = [];
  private scene: Phaser.Scene;
  private preview: boolean;
  private map: Phaser.Tilemaps.Tilemap | null = null;
  private props: Phaser.GameObjects.GameObject[] = [];
  private blades: Blade[] = [];
  private slides: { zone: Phaser.GameObjects.Zone; img: Phaser.GameObjects.Image }[] = [];
  private spinners: Phaser.GameObjects.Image[] = [];
  private flag!: Phaser.GameObjects.Image;
  private slab: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, preview: boolean) {
    this.scene = scene;
    this.preview = preview;
    this.walls = scene.physics.add.staticGroup();
    this.zones = scene.physics.add.staticGroup();
    this.movers = scene.physics.add.group({ immovable: true, allowGravity: false });
    this.slab = scene.add.graphics().setDepth(-4);
  }

  private zone(x: number, y: number, w: number, h: number, group: Phaser.Physics.Arcade.StaticGroup, kind: string, dir?: Vec): Phaser.GameObjects.Zone {
    const z = this.scene.add.zone(x, y, w, h).setData('k', kind);
    if (dir) z.setData('dx', dir.x).setData('dy', dir.y);
    group.add(z);
    return z;
  }

  private clear(): void {
    this.scene.tweens.killTweensOf([...this.slides.map((s) => s.zone), ...this.blades.map((b) => b.angle)]);
    for (const p of this.props) p.destroy();
    this.props = [];
    this.map?.destroy();
    this.walls.clear(true, true);
    this.zones.clear(true, true);
    this.movers.clear(true, true);
    this.slides = [];
    this.blades = [];
    this.spinners = [];
    this.fans = [];
  }

  /** Builds hole `index`, replacing the one before. */
  load(index: number): void {
    const s = this.scene;
    this.clear();
    const hole = HOLES[index]!;
    const l = (this.layout = parseHole(hole));
    this.rect = { x: 0, y: 0, width: l.cols * TILE, height: l.rows * TILE };
    this.tee = centerOf(l.tee);
    this.cup = centerOf(l.cup);
    this.chimneys = l.a && l.b ? { a: centerOf(l.a), b: centerOf(l.b) } : null;

    const data: number[][] = [];
    for (let r = 0; r < l.rows; r++) {
      const row: number[] = [];
      for (let c = 0; c < l.cols; c++) row.push(tileIndex(l.at(c, r), c, r));
      data.push(row);
    }
    this.map = s.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tiles = this.map.addTilesetImage(TILE_KEY, TILE_KEY, TILE, TILE, 1, 2);
    const layer = this.map.createLayer(0, tiles!, 0, 0) as Phaser.Tilemaps.TilemapLayer | null;
    // The layer is small and the camera may be rotated, so never let culling drop it.
    layer?.setDepth(0).setSkipCull(true);

    const { x, y, width, height } = this.rect;
    this.slab.clear().fillStyle(0x000000, 0.4).fillRoundedRect(x - 26, y - 14, width + 70, height + 70, 22);
    this.slab.fillStyle(0x2a2f45, 1).fillRoundedRect(x - 40, y - 40, width + 80, height + 80, 20);
    this.slab.lineStyle(5, 0xff5fa2, 0.8).strokeRoundedRect(x - 40, y - 40, width + 80, height + 80, 20);

    const wall = s.add.image(0, 0, bakeWalls(s, l)).setOrigin(0).setDepth(6);
    raise(wall, Math.max(width, height));
    this.props.push(wall);
    for (const q of mergeRects(l, (ch) => ch === '#')) {
      const r = rectOf(q);
      this.zone(r.x, r.y, r.w, r.h, this.walls, 'wall');
    }
    this.buildZones(l);
    this.buildCup();
    this.buildMovers(hole.movers ?? []);
  }

  private buildZones(l: Layout): void {
    for (const q of mergeRects(l, (ch) => zoneKind(ch) !== null)) {
      const r = rectOf(q);
      const dir = SLOPE_DIR[q.ch] ?? FAN_DIR[q.ch];
      this.zone(r.x, r.y, r.w, r.h, this.zones, zoneKind(q.ch)!, dir);
      if (FAN_DIR[q.ch]) this.addFan({ x: r.x, y: r.y, w: r.w, h: r.h, dir: dir! });
    }
  }

  private addFan(f: FanArea): void {
    this.fans.push(f);
    const size = Math.min(f.w, f.h) * 0.9;
    const img = this.scene.add.image(f.x, f.y, 'rg-fan').setDisplaySize(size, size).setAlpha(0.85).setDepth(3);
    this.spinners.push(img);
    this.props.push(img);
  }

  private buildCup(): void {
    const s = this.scene;
    const cup = s.add.image(this.cup.x, this.cup.y, 'rg-cup').setDisplaySize(CUP_R * 2.3, CUP_R * 2.3).setDepth(1);
    this.flag = s.add.image(this.cup.x, this.cup.y, 'rg-flag').setOrigin(0.17, 0.95).setScale(0.5).setDepth(9);
    this.props.push(cup, this.flag);
    this.zone(this.cup.x, this.cup.y, CUP_R * 4, CUP_R * 4, this.zones, 'cup');
  }

  private buildMovers(specs: NonNullable<(typeof HOLES)[number]['movers']>): void {
    const s = this.scene;
    for (const m of specs) {
      if (m.kind === 'slide') {
        const w = (m.w ?? 0.6) * TILE;
        const h = (m.h ?? 2) * TILE;
        const zone = s.add.zone(m.x * TILE, m.y * TILE, w, h);
        this.movers.add(zone);
        const body = zone.body as Phaser.Physics.Arcade.Body;
        body.setImmovable(true).setAllowGravity(false).setDirectControl(true);
        const img = s.add.image(zone.x, zone.y, 'rg-vent').setDisplaySize(w, h).setDepth(7);
        if (!this.preview) raise(img, Math.max(w, h));
        this.props.push(img);
        this.slides.push({ zone, img });
        s.tweens.add({
          targets: zone,
          x: zone.x + (m.dx ?? 0) * TILE,
          y: zone.y + (m.dy ?? 0) * TILE,
          duration: m.period / 2,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      } else {
        this.addBlade(m.x * TILE, m.y * TILE, (m.r ?? 1.3) * TILE, m.period);
      }
    }
  }

  private addBlade(x: number, y: number, reach: number, period: number): void {
    const s = this.scene;
    const squares: Phaser.GameObjects.Zone[] = [];
    const n = Math.floor((reach - SQ / 2) * 2 / GAP) + 1;
    for (let i = 0; i < n; i++) {
      const z = s.add.zone(x, y, SQ, SQ);
      this.movers.add(z);
      (z.body as Phaser.Physics.Arcade.Body).setImmovable(true).setAllowGravity(false).setDirectControl(true);
      squares.push(z);
    }
    const bar = s.add.image(x, y, 'rg-blade').setDisplaySize(reach * 2, 30).setDepth(7);
    this.props.push(bar);
    const angle = { a: 0 };
    s.tweens.add({ targets: angle, a: Math.PI * 2, duration: period, repeat: -1, ease: 'Linear' });
    this.blades.push({ hub: { x, y }, reach, angle, squares, bar });
  }

  /** Per frame: movers' visuals follow their bodies, blades turn, fans spin, the flag waves. */
  update(time: number, dt: number): void {
    for (const sl of this.slides) sl.img.setPosition(sl.zone.x, sl.zone.y);
    for (const b of this.blades) {
      const c = Math.cos(b.angle.a);
      const sn = Math.sin(b.angle.a);
      const n = b.squares.length;
      b.squares.forEach((z, i) => {
        const d = (i - (n - 1) / 2) * GAP;
        z.setPosition(b.hub.x + c * d, b.hub.y + sn * d);
      });
      b.bar.setRotation(b.angle.a);
    }
    for (const f of this.spinners) f.rotation += dt * 9;
    // The pole stands up on screen whatever the camera's turn.
    this.flag.setRotation(-turnOf(this.scene.cameras.main) + Math.sin(time / 380) * 0.07);
  }

  /** The flag at the cup, for a pulse when the ball drops. */
  get flagImage(): Phaser.GameObjects.Image {
    return this.flag;
  }
}
