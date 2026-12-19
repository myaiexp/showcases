// Hedgerow's tray: a Container holding the three draggable defender icons and their prices
import type * as Phaser from 'phaser';
import { DEFS, KINDS, type Kind } from './defenders.ts';
import { cost } from './economy.ts';
import type { Pt } from './garden.ts';
import { label } from '../../shared/game/text.ts';
import { screenOf, type Rect } from '../../shared/game/view.ts';
import { defKey, K } from './textures.ts';

export class Tray {
  readonly box: Phaser.GameObjects.Container;
  readonly icons: Phaser.GameObjects.Image[] = [];
  readonly home: Pt[] = [];
  private panel: Phaser.GameObjects.Graphics;
  private prices: Phaser.GameObjects.Text[] = [];
  private coins: Phaser.GameObjects.Image[] = [];
  private names: Phaser.GameObjects.Text[] = [];

  constructor(scene: Phaser.Scene, interactive: boolean) {
    const { res } = screenOf(scene);
    this.panel = scene.add.graphics();
    this.box = scene.add.container(0, 0, [this.panel]).setDepth(50);
    for (const kind of KINDS) {
      const icon = scene.add.image(0, 0, defKey(kind, 0)).setScale(1 / K).setData('kind', kind);
      const name = label(scene, 0, 0, DEFS[kind].name, { fontSize: '15px', fontStyle: '800', color: '#f6efd8', resolution: res * 2 }).setOrigin(0.5);
      const price = label(scene, 0, 0, String(cost(kind)), { fontSize: '22px', fontStyle: '900', color: '#ffd166', resolution: res * 2 }).setOrigin(0, 0.5);
      const coin = scene.add.image(0, 0, 'hr-seed').setScale(0.9 / K);
      this.box.add([name, coin, price, icon]);
      this.icons.push(icon);
      this.names.push(name);
      this.prices.push(price);
      this.coins.push(coin);
      this.home.push({ x: 0, y: 0 });
      if (interactive) {
        icon.setInteractive();
        scene.input.setDraggable(icon);
      }
    }
  }

  layout(r: Rect, landscape: boolean): void {
    this.panel.clear().fillStyle(0x1f2c1a, 0.94).fillRoundedRect(r.x, r.y, r.width, r.height, 18);
    this.panel.lineStyle(3, 0x5b7a45, 1).strokeRoundedRect(r.x, r.y, r.width, r.height, 18);
    KINDS.forEach((_, i) => {
      const cw = landscape ? r.width : r.width / 3;
      const ch = landscape ? r.height / 3 : r.height;
      const cx = r.x + (landscape ? cw / 2 : cw * (i + 0.5));
      const top = r.y + (landscape ? ch * i : 0);
      const icon = landscape ? { x: cx, y: top + 56 } : { x: cx - 66, y: top + 62 };
      const text = landscape ? { x: cx, y: top + 108 } : { x: cx + 42, y: top + 42 };
      this.home[i] = icon;
      this.icons[i]!.setPosition(icon.x, icon.y);
      this.names[i]!.setPosition(text.x, text.y);
      const p = this.prices[i]!;
      const w = p.width + 20;
      this.coins[i]!.setPosition(text.x - w / 2 + 8, text.y + 28);
      p.setPosition(text.x - w / 2 + 22, text.y + 28);
    });
  }

  /** Dims what the player cannot afford, and lets only the rest be dragged. */
  refresh(seeds: number, active: boolean): void {
    this.icons.forEach((icon, i) => {
      const ok = seeds >= cost(KINDS[i]!);
      icon.setAlpha(ok ? 1 : 0.4);
      this.prices[i]!.setColor(ok ? '#ffd166' : '#ff7a8a');
      if (icon.input) icon.input.draggable = ok && active;
    });
  }

  iconOf(kind: Kind): Phaser.GameObjects.Image {
    return this.icons[KINDS.indexOf(kind)]!;
  }
}
