// HUD widgets: a rounded touch button and a pixel-font text helper
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { FONT_KEY } from './pixelfont.ts';

export const INK = '#0d1a17';

export function pixel(scene: Phaser.Scene, text: string, scale: number, tint: number): Phaser.GameObjects.BitmapText {
  return scene.add.bitmapText(0, 0, FONT_KEY, text).setScale(scale).setTint(tint);
}

/** A touch-sized button: a rounded plate, a label and a zone that takes the tap. */
export class Button {
  readonly plate: Phaser.GameObjects.Graphics;
  readonly text: Phaser.GameObjects.Text;
  readonly zone: Phaser.GameObjects.Zone;
  w = 0;
  h = 0;
  private x = 0;
  private y = 0;
  private down = false;
  private fill: number;

  constructor(scene: Phaser.Scene, text: string, onTap: () => void, fill = 0x1d3b33) {
    this.fill = fill;
    this.plate = scene.add.graphics();
    this.text = label(scene, 0, 0, text, { fontSize: '15px', fontStyle: '800', color: '#eaf4e6' }).setOrigin(0.5);
    this.zone = scene.add.zone(0, 0, 10, 10).setOrigin(0).setInteractive();
    this.zone.on('pointerdown', () => this.press(true));
    this.zone.on('pointerout', () => this.press(false));
    this.zone.on('pointerup', () => {
      if (this.down) onTap();
      this.press(false);
    });
  }

  private press(on: boolean): void {
    this.down = on;
    this.draw();
  }

  private draw(): void {
    this.plate.clear();
    this.plate.fillStyle(this.down ? 0x2f5b4d : this.fill, 0.94).fillRoundedRect(this.x, this.y, this.w, this.h, 12);
    this.plate.lineStyle(2, 0x4f8f78, 0.9).strokeRoundedRect(this.x, this.y, this.w, this.h, 12);
  }

  place(x: number, y: number, w: number, h: number): void {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.zone.setPosition(x, y).setSize(w, h);
    this.text.setPosition(x + w / 2, y + h / 2);
    this.draw();
  }

  setVisible(on: boolean): void {
    this.plate.setVisible(on);
    this.text.setVisible(on);
    this.zone.setVisible(on);
    if (this.zone.input) this.zone.input.enabled = on;
  }
}
