// The minimap: a second camera onto a fixed-size RenderTexture that fills in as the miner explores
import * as Phaser from 'phaser';
import { COLS, ROWS, type Cave } from './cave.ts';
import { AIR, LEDGE, ROCK, tileAt } from './reach.ts';
import { PALETTE } from './textures.ts';
import { TILE } from './rules.ts';
import type { Items } from './items.ts';
import type { Screen } from '../../shared/game/view.ts';

/** The texture lives far from the cave, so only the minimap camera ever sees it. */
const OX = -6000;
const OY = -6000;
const W = COLS + 2;
const H = ROWS + 2;
const SEE = 7;
const ROCK_COLOUR = 0x5b6a8c;
const AIR_COLOUR = 0x1a2238;

export class Minimap {
  readonly camera: Phaser.Cameras.Scene2D.Camera;
  private readonly rt: Phaser.GameObjects.RenderTexture;
  private readonly seen = new Uint8Array(COLS * ROWS);
  private readonly me: Phaser.GameObjects.Rectangle;
  private readonly lift: Phaser.GameObjects.Rectangle;
  private readonly crystals: Phaser.GameObjects.Rectangle[] = [];
  private readonly lamps: Phaser.GameObjects.Rectangle[] = [];
  private cave: Cave | null = null;
  private dirty = false;

  constructor(scene: Phaser.Scene) {
    this.rt = scene.add.renderTexture(OX, OY, W, H).setOrigin(0, 0).setDepth(0);
    const dot = (colour: number, size: number): Phaser.GameObjects.Rectangle =>
      scene.add.rectangle(OX, OY, size, size, colour).setOrigin(0.5).setDepth(2).setVisible(false);
    for (let i = 0; i < 12; i++) this.crystals.push(dot(PALETTE.crystals[i % 4]!, 1.6));
    for (let i = 0; i < 6; i++) this.lamps.push(dot(PALETTE.oil, 1.8));
    this.lift = dot(PALETTE.lift, 2.4);
    this.me = dot(0xffffff, 2.2).setDepth(3);
    this.camera = scene.cameras.add(0, 0, 10, 10).setName('minimap').setZoom(1);
    this.camera.setScroll(OX, OY).setBackgroundColor('rgba(5,6,11,0.55)');
  }

  /** Puts the minimap in the top right corner, `width` CSS px wide. */
  layout(s: Screen, top: number, width: number): void {
    const w = Math.round(width * s.res);
    const h = Math.round((width * H * s.res) / W);
    const x = s.width * s.res - w - Math.round(8 * s.res);
    this.camera.setViewport(x, Math.round(top * s.res), w, h);
    this.camera.setZoom(w / W);
    this.camera.centerOn(OX + W / 2, OY + H / 2);
  }

  reset(cave: Cave): void {
    this.cave = cave;
    this.seen.fill(0);
    this.rt.clear();
    this.rt.fill(0x05060b, 0.6);
    const edge = 0x6b7a9f;
    this.rt.fill(edge, 1, 0, 0, W, 1).fill(edge, 1, 0, H - 1, W, 1).fill(edge, 1, 0, 0, 1, H).fill(edge, 1, W - 1, 0, 1, H);
    this.rt.render();
    this.crystals.forEach((d) => d.setVisible(false));
    this.lamps.forEach((d) => d.setVisible(false));
    this.lift.setVisible(false);
    // Start with the neighbourhood of the start drawn, and the lift marked, so it never reads empty.
    this.explore(cave.start.x, cave.start.y);
    this.dirty = true;
  }

  /** Marks the cells around the miner as seen and paints the new ones. */
  explore(cx: number, cy: number): void {
    const cave = this.cave;
    if (!cave) return;
    const g = cave.grid;
    for (let y = Math.max(0, cy - SEE); y <= Math.min(ROWS - 2, cy + SEE); y++) {
      for (let x = Math.max(0, cx - SEE); x <= Math.min(COLS - 1, cx + SEE); x++) {
        const i = y * COLS + x;
        if (this.seen[i] || (x - cx) ** 2 + (y - cy) ** 2 > SEE * SEE) continue;
        this.seen[i] = 1;
        const t = tileAt(g, x, y);
        this.rt.fill(t === ROCK ? ROCK_COLOUR : t === LEDGE ? 0xc4d0ea : t === AIR ? AIR_COLOUR : 0, 1, x + 1, y + 1, 1, 1);
        this.dirty = true;
      }
    }
  }

  update(x: number, y: number, items: Items): void {
    const cx = Math.floor(x / TILE);
    const cy = Math.floor(y / TILE);
    this.explore(cx, cy);
    if (this.dirty) {
      this.rt.render();
      this.dirty = false;
    }
    const at = (px: number, py: number): [number, number] => [OX + 1 + px / TILE, OY + 1 + py / TILE];
    const seenAt = (px: number, py: number): boolean => !!this.seen[Math.floor(py / TILE) * COLS + Math.floor(px / TILE)];
    this.me.setPosition(...at(x, y)).setVisible(true);
    items.crystals.forEach((k, i) => {
      this.crystals[i]!.setPosition(...at(k.x, k.y)).setVisible(!k.got && seenAt(k.x, k.y));
    });
    for (let i = 0; i < items.lampCount; i++) {
      const l = items.lamps[i]!;
      this.lamps[i]!.setPosition(...at(l.x, l.y)).setVisible(l.stock > 0 && seenAt(l.x, l.y));
    }
    const lc = items.liftCell;
    this.lift.setPosition(...at(lc.x, lc.y)).setVisible(true);
  }
}
