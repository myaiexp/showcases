// Gravel Rally panels: title card and result card
import type * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Screen } from '../../shared/game/view.ts';
import type { GameCtx } from './ctx.ts';
import { clock, timeOf } from './laps.ts';

const INK = 0x14170f;
const GOLD = 0xffcf4a;

export type PanelKind = 'attract' | 'over' | '';

export class Panels {
  private ctx: GameCtx;
  private touch: boolean;
  private card: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private body: Phaser.GameObjects.Text;
  private big: Phaser.GameObjects.Text;
  private note: Phaser.GameObjects.Text;
  private cta: Phaser.GameObjects.Text;
  kind: PanelKind = '';

  constructor(scene: Phaser.Scene, ctx: GameCtx, touch: boolean) {
    this.ctx = ctx;
    this.touch = touch;
    // Backdrop first, text after: the card never paints over its own words.
    this.card = scene.add.graphics().setDepth(40);
    const c = { align: 'center', color: '#f4efe2' };
    this.title = label(scene, 0, 0, '', { ...c, fontSize: '38px', fontStyle: '900' }).setOrigin(0.5, 0).setDepth(41);
    this.body = label(scene, 0, 0, '', { ...c, fontSize: '15px', fontStyle: '500', lineSpacing: 4 }).setOrigin(0.5, 0).setDepth(41);
    this.big = label(scene, 0, 0, '', { ...c, fontSize: '40px', fontStyle: '900', color: '#ffcf4a' }).setOrigin(0.5, 0).setDepth(41);
    this.note = label(scene, 0, 0, '', { ...c, fontSize: '15px', fontStyle: '800', color: '#ffcf4a' }).setOrigin(0.5, 0).setDepth(41);
    this.cta = label(scene, 0, 0, '', { ...c, fontSize: '19px', fontStyle: '900', color: '#14170f' }).setOrigin(0.5, 0).setDepth(42);
    scene.tweens.add({ targets: this.cta, scale: 1.07, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.hide();
  }

  show(kind: 'attract' | 'over', s: Screen): void {
    this.kind = kind;
    const { flow, hud } = this.ctx;
    const go = this.touch ? 'Tap' : 'Click';
    if (kind === 'attract') {
      this.title.setText('Gravel Rally');
      this.body.setText(
        `Three laps of a forest stage against the clock and your best lap's ghost. Tarmac grips, gravel slides.\n${
          this.touch
            ? 'Hold the left or right half to steer, throttle is automatic. Hold both to brake.'
            : 'Arrows or WASD to drive, down to brake, space for the handbrake.'
        }`,
      );
      this.big.setText('');
      this.note.setText(flow.best != null ? `Best today ${clock(timeOf(flow.best) / 1000)}` : 'Stage of the day');
      this.cta.setText(`${go} to play`);
    } else {
      this.title.setText('Finished');
      this.body.setText(
        `${hud.times.map((t) => clock(t)).join('  ·  ')}\nBest lap ${hud.bestLap != null ? clock(hud.bestLap) : '-'}`,
      );
      this.big.setText(hud.total != null ? clock(hud.total) : '');
      const r = hud.result;
      this.note.setText(r?.isNew ? 'New best' : r?.best != null ? `Best today ${clock(timeOf(r.best) / 1000)}` : '');
      this.cta.setText(`${go} to play again`);
    }
    this.layout(s, kind);
  }

  layout(s: Screen, kind: PanelKind = this.kind): void {
    if (!kind) return;
    const pw = Math.min(420, s.width - 24);
    const wrap = pw - 40;
    this.title.setFontSize(pw < 300 ? 30 : 38).setWordWrapWidth(wrap);
    this.body.setWordWrapWidth(wrap);
    const over = kind === 'over';
    const parts = over ? [this.title, this.big, this.body, this.note, this.cta] : [this.title, this.body, this.note, this.cta];
    const gaps = over ? [4, 10, 12, 16] : [10, 14, 16];
    for (const p of [this.title, this.body, this.big, this.note, this.cta]) p.setVisible(parts.includes(p));
    const total = parts.reduce((a, p, i) => a + p.height + (gaps[i] ?? 0), 0) + 44;
    const top = Math.max(8, (s.height - total) / 2);
    let y = top + 20;
    for (const [i, p] of parts.entries()) {
      p.setPosition(s.width / 2, y);
      y += p.height + (gaps[i] ?? 0);
    }
    const x = (s.width - pw) / 2;
    this.card.clear().fillStyle(INK, 0.82).fillRoundedRect(x, top, pw, total, 16);
    this.card.lineStyle(2, GOLD, 0.55).strokeRoundedRect(x, top, pw, total, 16);
    // The call to action is a solid button with dark type.
    const bw = this.cta.width + 46;
    this.card.fillStyle(GOLD, 1).fillRoundedRect((s.width - bw) / 2, this.cta.y - 9, bw, this.cta.height + 18, 13);
  }

  hide(): void {
    this.kind = '';
    this.card.clear();
    for (const t of [this.title, this.body, this.big, this.note, this.cta]) t.setVisible(false);
  }
}
