// Rooftop Golf HUD: hole and stroke counts, the scorecard strip, result banners, title and over panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { REG, type Banner, type GameCtx } from './ctx.ts';
import { HOLES, PARS } from './holes.ts';
import { Panels, type OverInfo } from './panels.ts';
import { card, overLabel } from './shot.ts';
import { PAL } from './textures.ts';

const hex = (css: string): number => parseInt(css.slice(1), 16);
const TONES: Record<Banner['tone'], { fill: number; text: string; sub: string }> = {
  ace: { fill: hex(PAL.gold), text: '#2a1a00', sub: '#5a3d00' },
  good: { fill: hex(PAL.teal), text: '#04302a', sub: '#0a4a40' },
  plain: { fill: 0x0b0e1b, text: '#ffffff', sub: '#b9c4da' },
  bad: { fill: 0x3a1230, text: '#ff9ac4', sub: '#d9a7c2' },
};
const STRIP_Y = 26;

export class Hud extends Phaser.Scene {
  private ctx: GameCtx;
  private screen: Screen = { width: 0, height: 0, res: 1 };
  private holeTag!: Phaser.GameObjects.Text;
  private name!: Phaser.GameObjects.Text;
  private par!: Phaser.GameObjects.Text;
  private strokes!: Phaser.GameObjects.Text;
  private total!: Phaser.GameObjects.Text;
  private strip!: Phaser.GameObjects.Graphics;
  private pips: Phaser.GameObjects.Text[] = [];
  private banner!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerSub!: Phaser.GameObjects.Text;
  private panels!: Panels;
  private shown = '';
  private lastBanner = 0;
  private lastStrokes = -1;
  private overAt = 0;
  private dirty = true;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    hudCamera(this);
    const small = this.ctx.stage.preview;
    const stroke = { stroke: '#0b0e1b', strokeThickness: 4 };
    this.holeTag = label(this, 0, 0, '', { fontSize: small ? '12px' : '12px', fontStyle: '800', color: PAL.gold, ...stroke });
    this.name = label(this, 0, 0, '', { fontSize: small ? '15px' : '22px', fontStyle: '900', ...stroke });
    this.par = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '700', color: '#dfe6f4', ...stroke });
    this.strokes = label(this, 0, 0, '0', { fontSize: small ? '30px' : '44px', fontStyle: '900', ...stroke }).setOrigin(1, 0);
    this.total = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '700', color: '#dfe6f4', ...stroke }).setOrigin(1, 0);
    this.strip = this.add.graphics();
    for (let i = 0; i < PARS.length; i++) this.pips.push(label(this, 0, 0, '', { fontSize: '12px', fontStyle: '800' }).setOrigin(0.5));
    this.bannerBg = this.add.graphics();
    this.bannerText = label(this, 0, 0, '', { fontSize: '30px', fontStyle: '900' }).setOrigin(0.5, 0);
    this.bannerSub = label(this, 0, 0, '', { fontSize: '14px', fontStyle: '700' }).setOrigin(0.5, 0);
    this.banner = this.add.container(0, 0, [this.bannerBg, this.bannerText, this.bannerSub]).setAlpha(0).setDepth(5);
    this.panels = new Panels(this);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.tap());
    onResize(this, (s) => {
      this.screen = s;
      this.shown = '';
      this.dirty = true;
      this.layout();
    });
  }

  private tap(): void {
    const f = this.ctx.flow;
    if (f.phase === 'attract' || (f.phase === 'over' && this.time.now - this.overAt > 700)) f.play();
  }

  private layout(): void {
    const { width: w, height: h } = this.screen;
    const small = this.ctx.stage.preview;
    this.holeTag.setPosition(14, small ? 8 : 12).setText(small ? '' : this.holeTag.text);
    this.name.setPosition(14, small ? 9 : 26);
    this.par.setPosition(14, small ? 28 : 54);
    this.strokes.setPosition(w - 14, small ? 4 : 8);
    this.total.setPosition(w - 14, small ? 40 : 58);
    this.banner.setPosition(w / 2, small ? 54 : 84);
    this.pips.forEach((p) => p.setVisible(!small));
    this.strip.setPosition(0, h - STRIP_Y - 14).setVisible(!small);
    this.pips.forEach((p, i) => p.setPosition(this.pipX(i), h - STRIP_Y));
  }

  private pipSize(): number {
    return Math.min(30, (this.screen.width - 24) / PARS.length - 4);
  }

  private pipX(i: number): number {
    const sz = this.pipSize() + 4;
    return this.screen.width / 2 - (sz * PARS.length) / 2 + sz * i + sz / 2;
  }

  /** The scorecard strip: nine squares, coloured against par as holes are finished. */
  private drawStrip(strokes: (number | null)[], at: number): void {
    const sz = this.pipSize();
    const g = this.strip.clear();
    strokes.forEach((v, i) => {
      const x = this.pipX(i) - sz / 2;
      const par = PARS[i]!;
      const fill = v == null ? 0x0b0e1b : v === 1 ? hex(PAL.gold) : v < par ? hex(PAL.teal) : v === par ? 0xdfe6f4 : hex(PAL.pink);
      g.fillStyle(fill, v == null ? 0.7 : 1).fillRoundedRect(x, 0, sz, sz + 2, 6);
      if (i === at) g.lineStyle(2, hex(PAL.gold), 1).strokeRoundedRect(x - 2, -2, sz + 4, sz + 6, 7);
      const t = this.pips[i]!;
      t.setText(v == null ? String(i + 1) : String(v)).setColor(v == null ? '#8fa0bd' : '#0b0e1b');
    });
  }

  private showBanner(b: Banner): void {
    const tone = TONES[b.tone];
    const big = b.tone === 'ace' ? 36 : this.ctx.stage.preview ? 22 : 30;
    this.bannerText.setText(b.text).setFontSize(big).setColor(tone.text).setPosition(0, 8);
    this.bannerSub.setText(b.sub).setColor(tone.sub).setPosition(0, 8 + this.bannerText.height + 2).setVisible(b.sub !== '');
    const w = Math.max(this.bannerText.width, this.bannerSub.width) + 44;
    const h = this.bannerText.height + (b.sub ? this.bannerSub.height + 2 : 0) + 18;
    this.bannerBg.clear().fillStyle(tone.fill, b.tone === 'plain' ? 0.82 : 1).fillRoundedRect(-w / 2, 0, w, h, 14);
    this.tweens.killTweensOf(this.banner);
    this.banner.setAlpha(0).setScale(0.8);
    const hold = b.tone === 'ace' ? 1900 : b.text.startsWith('Hole') ? 1100 : 1200;
    this.tweens.chain({
      targets: this.banner,
      tweens: [
        { alpha: 1, scale: 1, duration: 200, ease: 'Back.easeOut' },
        { alpha: 0, delay: hold, duration: 300 },
      ],
    });
  }

  override update(): void {
    const f = this.ctx.flow;
    const preview = this.ctx.stage.preview;
    const hole = (this.registry.get(REG.hole) as number | undefined) ?? 0;
    const strokes = (this.registry.get(REG.strokes) as number | undefined) ?? 0;
    const cardNow = (this.registry.get(REG.card) as (number | null)[] | undefined) ?? PARS.map(() => null);
    const hd = HOLES[hole]!;
    if (strokes !== this.lastStrokes || this.dirty) {
      if (this.lastStrokes >= 0 && strokes > this.lastStrokes) {
        this.tweens.killTweensOf(this.strokes);
        this.strokes.setScale(1.3);
        this.tweens.add({ targets: this.strokes, scale: 1, duration: 240, ease: 'Back.easeOut' });
      }
      this.lastStrokes = strokes;
      this.strokes.setText(String(strokes));
    }
    const c = card(cardNow, PARS);
    this.holeTag.setText(preview ? '' : `HOLE ${hole + 1} OF ${PARS.length}`);
    this.name.setText(preview ? `${hole + 1}  Par ${hd.par}` : hd.name);
    this.par.setText(preview ? '' : `Par ${hd.par}`);
    this.total.setText(c.played > 0 ? `Total ${overLabel(c.over)}` : '');
    if (!preview) this.drawStrip(cardNow, hole);
    this.dirty = false;
    const b = this.registry.get(REG.banner) as Banner | undefined;
    if (b && b.id !== this.lastBanner) {
      this.lastBanner = b.id;
      this.showBanner(b);
    }
    this.updatePanels(f.phase, preview);
  }

  private updatePanels(phase: string, preview: boolean): void {
    const f = this.ctx.flow;
    const r = this.registry.get(REG.result) as { best: number | null; isNew: boolean } | null;
    let kind = '';
    if (!preview && phase === 'attract') kind = 'attract';
    else if (!preview && phase === 'over' && r) kind = 'over';
    if (phase === 'over' && this.overAt === 0) this.overAt = this.time.now;
    if (phase !== 'over') this.overAt = 0;
    if (kind === this.shown) return;
    this.shown = kind;
    if (kind === 'attract') this.panels.attract(this.screen, f.best);
    else if (kind === 'over' && r) {
      const strokes = (this.registry.get(REG.card) as (number | null)[]) ?? [];
      const info: OverInfo = { strokes, best: r.best, isNew: r.isNew };
      this.panels.over(this.screen, info);
    } else this.panels.hide();
  }
}
