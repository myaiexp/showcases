// Rooftop Golf panels: the title card for the attract loop and the round-over scorecard
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Screen } from '../../shared/game/view.ts';
import { PARS } from './holes.ts';
import { card, fromScore, overLabel } from './shot.ts';
import { PAL } from './textures.ts';

const INK = 0x0b0e1b;
const hex = (css: string): number => parseInt(css.slice(1), 16);
const CELLS = (PARS.length + 2) * 3;

export interface OverInfo {
  strokes: (number | null)[];
  best: number | null;
  isNew: boolean;
}

export class Panels {
  private scene: Phaser.Scene;
  private bg: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private body: Phaser.GameObjects.Text;
  private result: Phaser.GameObjects.Text;
  private cta: Phaser.GameObjects.Text;
  private cells: Phaser.GameObjects.Text[] = [];
  private touch: boolean;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.touch = scene.sys.game.device.input.touch;
    // The backdrop is made first, so every text made after it draws on top.
    this.bg = scene.add.graphics();
    const c = { align: 'center', color: '#e8eef6' };
    this.title = label(scene, 0, 0, '', { ...c, fontSize: '34px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0);
    this.body = label(scene, 0, 0, '', { ...c, fontSize: '15px', fontStyle: '500', lineSpacing: 4 }).setOrigin(0.5, 0);
    this.result = label(scene, 0, 0, '', { ...c, fontSize: '16px', fontStyle: '800', color: PAL.gold }).setOrigin(0.5, 0);
    this.cta = label(scene, 0, 0, '', { ...c, fontSize: '19px', fontStyle: '900', color: '#0b0e1b' }).setOrigin(0.5, 0);
    scene.tweens.add({ targets: this.cta, scale: 1.07, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    for (let i = 0; i < CELLS; i++) this.cells.push(label(scene, 0, 0, '', { fontSize: '13px', fontStyle: '800', fontFamily: 'Inter, system-ui, sans-serif' }).setOrigin(0.5));
    this.hide();
  }

  hide(): void {
    this.bg.clear();
    for (const t of [this.title, this.body, this.result, this.cta, ...this.cells]) t.setVisible(false);
  }

  /** Where a tap counts as the call to action's button. */
  private frame(s: Screen, h: number): { pw: number; top: number } {
    const pw = Math.min(400, s.width - 24);
    const top = Math.max(8, (s.height - h) / 2);
    this.bg.clear().fillStyle(INK, 0.84).fillRoundedRect((s.width - pw) / 2, top, pw, h, 16);
    this.bg.lineStyle(2, hex(PAL.pink), 0.6).strokeRoundedRect((s.width - pw) / 2, top, pw, h, 16);
    return { pw, top };
  }

  private button(s: Screen, text: string, y: number): void {
    this.cta.setText(text).setPosition(s.width / 2, y).setVisible(true);
    const bw = this.cta.width + 44;
    this.bg.fillStyle(hex(PAL.gold), 1).fillRoundedRect((s.width - bw) / 2, y - 8, bw, this.cta.height + 16, 12);
  }

  attract(s: Screen, best: number | null): void {
    this.hide();
    const go = this.touch ? 'Tap' : 'Click';
    const pw = Math.min(400, s.width - 24);
    const how = this.touch ? 'Press by the ball, drag back, let go.' : 'Drag back from the ball and let go, or use arrows and space.';
    this.title.setText('Rooftop Golf').setFontSize(pw < 300 ? 28 : 36).setWordWrapWidth(pw - 40);
    this.body.setText(`Nine holes in the sky. Sink each ball in the fewest strokes.\n${how}`).setWordWrapWidth(pw - 40);
    this.result.setText(best != null ? `Best ${overLabel(fromScore(best))} vs par` : '');
    this.cta.setText(`${go} to play`);
    const parts = [this.title, this.body, this.result, this.cta];
    const gaps = [8, 10, 18];
    const total = parts.reduce((n, p, i) => n + p.height + (gaps[i] ?? 0), 0) + 44;
    const { top } = this.frame(s, total);
    let y = top + 18;
    parts.forEach((p, i) => {
      p.setPosition(s.width / 2, y).setVisible(true);
      if (p === this.cta) this.button(s, `${go} to play`, y);
      y += p.height + (gaps[i] ?? 0);
    });
  }

  over(s: Screen, o: OverInfo): void {
    this.hide();
    const c = card(o.strokes, PARS);
    const go = this.touch ? 'Tap' : 'Click';
    const n = PARS.length;
    const cw = Math.min(34, (Math.min(400, s.width - 24) - 28) / (n + 2));
    const pw = cw * (n + 2) + 28;
    this.title.setText(overLabel(c.over) === 'E' ? 'Level par' : `${overLabel(c.over)} vs par`).setFontSize(pw < 300 ? 28 : 34).setWordWrapWidth(pw);
    this.body.setText(`${c.strokes} strokes over nine holes`).setWordWrapWidth(pw);
    this.result.setText(o.isNew ? 'New best' : o.best != null ? `Best ${overLabel(fromScore(o.best))} vs par` : '');
    this.cta.setText(`${go} to play again`);
    const rowH = 28;
    const gridH = rowH * 3;
    const parts = [this.title, this.body];
    const total = parts.reduce((t, p) => t + p.height + 8, 0) + gridH + 18 + this.result.height + 16 + this.cta.height + 50;
    const { top } = this.frame(s, total);
    let y = top + 18;
    parts.forEach((p) => {
      p.setPosition(s.width / 2, y).setVisible(true);
      y += p.height + 8;
    });
    this.grid(s, y + 6, cw, rowH, o.strokes, c.strokes);
    y += gridH + 18;
    this.result.setPosition(s.width / 2, y).setVisible(true);
    y += this.result.height + 16;
    this.button(s, `${go} to play again`, y);
  }

  /** Hole numbers, pars and the player's strokes, coloured against par. */
  private grid(s: Screen, y0: number, cw: number, rowH: number, strokes: (number | null)[], sum: number): void {
    const n = PARS.length;
    const x0 = s.width / 2 - (cw * (n + 2)) / 2;
    const parSum = PARS.reduce((a, b) => a + b, 0);
    this.bg.fillStyle(0xffffff, 0.07).fillRoundedRect(x0 - 4, y0 + rowH, cw * (n + 2) + 8, rowH, 6);
    const rows: [string, string[], (i: number) => string][] = [
      ['', PARS.map((_, i) => String(i + 1)), () => '#8fa0bd'],
      ['Par', PARS.map(String), () => '#c9d3e6'],
      ['You', strokes.map((v) => (v == null ? '\u2013' : String(v))), (i) => this.tone(strokes[i], PARS[i]!)],
    ];
    rows.forEach(([name, vals, tone], r) => {
      const y = y0 + r * rowH + rowH / 2;
      const all = [name, ...vals, r === 0 ? 'Tot' : r === 1 ? String(parSum) : String(sum)];
      all.forEach((v, k) => {
        const t = this.cells[r * (n + 2) + k]!;
        const colour = k === 0 ? '#8fa0bd' : k === n + 1 ? (r === 2 ? '#ffffff' : '#8fa0bd') : tone(k - 1);
        t.setText(v).setColor(colour).setPosition(x0 + cw * k + cw / 2, y).setVisible(true);
      });
    });
  }

  private tone(v: number | null | undefined, par: number): string {
    if (v == null) return '#8fa0bd';
    if (v === 1) return PAL.gold;
    return v < par ? '#7dffb0' : v === par ? '#ffffff' : '#ff8fb8';
  }
}
