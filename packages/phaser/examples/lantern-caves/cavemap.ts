// The lit cave: an autotiled, normal-mapped tilemap made at run time from the generator's grid
import * as Phaser from 'phaser';
import { COLS, ROWS, type Cave } from './cave.ts';
import { LEDGE, ROCK, tileAt, type Grid } from './reach.ts';
import { TILE } from './rules.ts';
import { LEDGE_TILE, SHEET_KEY, WALL_KEY, tilesetArgs } from './textures.ts';

/** Which of a rock cell's four neighbours are open: N 1, E 2, S 4, W 8 (picks the tile frame). */
export function openMask(g: Grid, x: number, y: number): number {
  const open = (nx: number, ny: number): boolean => nx >= 0 && nx < g.w && tileAt(g, nx, ny) !== ROCK;
  return (open(x, y - 1) ? 1 : 0) | (open(x + 1, y) ? 2 : 0) | (open(x, y + 1) ? 4 : 0) | (open(x - 1, y) ? 8 : 0);
}

export class CaveMap {
  readonly width = COLS * TILE;
  readonly height = ROWS * TILE;
  private readonly scene: Phaser.Scene;
  private readonly wall: Phaser.GameObjects.TileSprite;
  private readonly targets: Phaser.Types.Physics.Arcade.ArcadeColliderType[] = [];
  private colliders: Phaser.Physics.Arcade.Collider[] = [];
  private map: Phaser.Tilemaps.Tilemap | null = null;
  layer: Phaser.Tilemaps.TilemapLayer | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.wall = scene.add
      .tileSprite(this.width / 2, this.height / 2, this.width, this.height, WALL_KEY)
      .setDepth(-10)
      .setLighting(true);
  }

  /** Bodies that collide with the rock (re-registered on every build). */
  collide(...things: Phaser.Types.Physics.Arcade.ArcadeColliderType[]): void {
    this.targets.push(...things);
  }

  build(cave: Cave): void {
    const g = cave.grid;
    for (const c of this.colliders) c.destroy();
    this.colliders = [];
    this.map?.destroy();
    const data: number[][] = [];
    for (let y = 0; y < g.h; y++) {
      const row: number[] = [];
      for (let x = 0; x < g.w; x++) {
        const t = g.cells[y * g.w + x];
        row.push(t === ROCK ? openMask(g, x, y) : t === LEDGE ? LEDGE_TILE : -1);
      }
      data.push(row);
    }
    this.map = this.scene.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tiles = this.map.addTilesetImage(SHEET_KEY, SHEET_KEY, TILE, TILE, tilesetArgs.margin, tilesetArgs.spacing)!;
    const layer = this.map.createLayer(0, tiles, 0, 0) as Phaser.Tilemaps.TilemapLayer;
    layer.setLighting(true).setDepth(0);
    layer.setCollisionBetween(0, LEDGE_TILE - 1);
    // A ledge holds you up from above only: no side faces, no underside.
    layer.forEachTile((tile) => {
      if (tile.index !== LEDGE_TILE) return;
      tile.collideUp = true;
      tile.faceTop = true;
    });
    this.layer = layer;
    this.colliders = this.targets.map((t) => this.scene.physics.add.collider(t, layer));
  }
}
