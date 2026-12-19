// Human input: arrows/WASD with repeat, Z undo, R restart, the HUD swipe
import * as Phaser from 'phaser';
import { NONE, type GameCtx, type Intent } from './game.ts';
import type { Dir } from './sokoban.ts';

const FIRST_REPEAT = 240;
const REPEAT = 135;

type Keys = Record<'up' | 'down' | 'left' | 'right', Phaser.Input.Keyboard.Key[]>;

export class Human {
  private readonly keys: Keys;
  private readonly undoKey: Phaser.Input.Keyboard.Key;
  private readonly restartKey: Phaser.Input.Keyboard.Key;
  private held: Dir | null = null;
  private nextAt = 0;
  private undoAsked = false;
  private restartAsked = false;
  private readonly ctx: GameCtx;
  private readonly onUndo = (): void => {
    this.undoAsked = true;
  };
  private readonly onRestart = (): void => {
    this.restartAsked = true;
  };

  constructor(scene: Phaser.Scene, ctx: GameCtx) {
    this.ctx = ctx;
    const kb = scene.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: [kb.addKey(K.UP), kb.addKey(K.W)],
      down: [kb.addKey(K.DOWN), kb.addKey(K.S)],
      left: [kb.addKey(K.LEFT), kb.addKey(K.A)],
      right: [kb.addKey(K.RIGHT), kb.addKey(K.D)],
    };
    this.undoKey = kb.addKey(K.Z);
    this.restartKey = kb.addKey(K.R);
    ctx.bus.on('undo', this.onUndo);
    ctx.bus.on('restart', this.onRestart);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      ctx.bus.off('undo', this.onUndo);
      ctx.bus.off('restart', this.onRestart);
    });
  }

  /** What is asked this tick. A new press steps at once; a held key or swipe repeats. */
  read(time: number): Intent {
    const JD = Phaser.Input.Keyboard.JustDown;
    const undo = JD(this.undoKey) || this.undoAsked;
    const restart = JD(this.restartKey) || this.restartAsked;
    this.undoAsked = false;
    this.restartAsked = false;
    let fresh: Dir | null = null;
    let down: Dir | null = null;
    const table: [Dir, Phaser.Input.Keyboard.Key[]][] = [
      ['U', this.keys.up],
      ['D', this.keys.down],
      ['L', this.keys.left],
      ['R', this.keys.right],
    ];
    for (const [d, ks] of table) {
      for (const k of ks) {
        if (JD(k)) fresh = d;
        if (k.isDown && !down) down = d;
      }
    }
    down ??= this.ctx.pad.held;
    let move: Dir | null = null;
    if (fresh) {
      move = fresh;
      this.held = fresh;
      this.nextAt = time + FIRST_REPEAT;
    } else if (down && down !== this.held) {
      move = down;
      this.held = down;
      this.nextAt = time + FIRST_REPEAT;
    } else if (down && time >= this.nextAt) {
      move = down;
      this.nextAt = time + REPEAT;
    } else if (!down) {
      this.held = null;
    }
    if (!move && !undo && !restart) return NONE;
    return { move, undo, restart };
  }
}
