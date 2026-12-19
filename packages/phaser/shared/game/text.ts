// HUD text for the showcase games: Inter, rendered at the canvas resolution so it stays sharp
import type * as Phaser from 'phaser';
import { screenOf } from './view.ts';

export const FONT = 'Inter, system-ui, sans-serif';

/**
 * A Text in Inter whose texture has `res` pixels per unit, so under hudCamera (zoom res) it maps
 * one texel to one device pixel. `style` overrides the defaults (16px, white).
 */
export function label(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  style: Phaser.Types.GameObjects.Text.TextStyle = {},
): Phaser.GameObjects.Text {
  const { res } = screenOf(scene);
  return scene.add.text(x, y, text, {
    fontFamily: FONT,
    fontSize: '16px',
    color: '#ffffff',
    resolution: res,
    ...style,
  });
}
