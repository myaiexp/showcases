// Moth inserts: lit arrows, pips and save moth, halos drawn into the canvas
import * as Phaser from 'phaser';
import { H, LANES, LOCK, TARGETS, W } from './geometry.ts';
import { MULT_CAP, type TableState } from './table.ts';

const GOLD = '#ffd36b';
const DIM = 'rgba(120,96,50,0.35)';

/** One canvas texture on one image, redrawn only when the table's lights change, glowing as a whole. */
export class Inserts {
  readonly image: Phaser.GameObjects.Image;
  private tex: Phaser.Textures.CanvasTexture;
  private sig = '';

  constructor(scene: Phaser.Scene) {
    const tex = scene.textures.exists('mp-inserts') ? (scene.textures.get('mp-inserts') as Phaser.Textures.CanvasTexture) : scene.textures.createCanvas('mp-inserts', W, H)!;
    this.tex = tex;
    this.image = scene.add.image(0, 0, 'mp-inserts').setOrigin(0, 0).setDepth(1);
  }

  update(s: Readonly<TableState>, time: number): void {
    const pulse = Math.floor(time / 300) % 2;
    const sig = [s.lanes.join(), s.down.join(), s.mult, s.locked, s.multiball ? pulse : 0, s.saveMs > 0 ? pulse : 0, s.lanternMs > 0].join('|');
    if (sig === this.sig) return;
    this.sig = sig;
    const c = this.tex.context;
    c.clearRect(0, 0, W, H);
    // Lit shapes carry their own halo (canvas shadow), drawn only when the lights change.
    const lit = (on: boolean): string => {
      c.shadowColor = on ? 'rgba(255,190,90,0.95)' : 'rgba(0,0,0,0)';
      c.shadowBlur = on ? 9 : 0;
      return on ? GOLD : DIM;
    };
    LANES.forEach((p, i) => {
      c.fillStyle = lit(s.lanes[i]!);
      c.beginPath();
      c.moveTo(p.x - 9, p.y - 7);
      c.lineTo(p.x + 9, p.y - 7);
      c.lineTo(p.x, p.y + 9);
      c.closePath();
      c.fill();
    });
    TARGETS.forEach((t, i) => {
      c.shadowColor = s.down[i] ? 'rgba(240,160,255,0.95)' : 'rgba(0,0,0,0)';
      c.shadowBlur = s.down[i] ? 9 : 0;
      c.fillStyle = s.down[i] ? '#f0a0ff' : 'rgba(150,90,160,0.35)';
      c.beginPath();
      c.arc(t.x + 20, t.y, 3.5, 0, 7);
      c.fill();
    });
    for (let i = 0; i < MULT_CAP; i++) {
      c.fillStyle = lit(i < s.mult);
      c.beginPath();
      c.arc(122 + i * 29, 116, 6, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 2; i++) {
      c.fillStyle = lit(i < s.locked || (s.multiball && pulse === 1));
      c.beginPath();
      c.arc(LOCK.x - 9 + i * 18, LOCK.y + 26, 4, 0, 7);
      c.fill();
    }
    c.strokeStyle = lit(s.multiball && pulse === 1);
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(LOCK.x, LOCK.y, LOCK.r + 4, 0, 7);
    c.stroke();
    // The ball-save moth, between the slingshots.
    c.fillStyle = lit(s.saveMs > 0 && pulse === 0);
    for (const k of [-1, 1]) {
      c.beginPath();
      c.ellipse(164 + k * 11, 592, 11, 7, k * 0.45, 0, 7);
      c.ellipse(164 + k * 8, 602, 8, 5, -k * 0.4, 0, 7);
      c.fill();
    }
    c.shadowBlur = 0;
    this.tex.refresh();
  }
}
